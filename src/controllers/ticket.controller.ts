import {
  repository,
} from '@loopback/repository';
import {
  post,
  get,
  patch,
  param,
  requestBody,
  HttpErrors,
} from '@loopback/rest';
import {authenticate} from '@loopback/authentication';
import {inject} from '@loopback/core';
import {SecurityBindings, UserProfile} from '@loopback/security';

import {
  TicketRepository,
  TicketlogRepository,
  AdminusersRepository,
  EscalationmatrixRepository,
  SupportsettingRepository,
} from '../repositories';

import {getUnixTimestamp} from '../utils';

/**
 * CONFIG
 */
const SUPPORT_AGENT_ROLE_ID = 'SUPPORT_AGENT';
const SUPER_ADMIN_ROLE_ID = 'SUPER_ADMIN';

export class TicketController {
  constructor(
    @repository(TicketRepository)
    private ticketRepo: TicketRepository,

    @repository(TicketlogRepository)
    private logRepo: TicketlogRepository,

    @repository(AdminusersRepository)
    private adminRepo: AdminusersRepository,

    @repository(EscalationmatrixRepository)
    private escalationRepo: EscalationmatrixRepository,

    @repository(SupportsettingRepository)
    private supportSettingRepo: SupportsettingRepository,
  ) {}

  /* ======================================================
     CREATE TICKET (Customer / Bot / Admin)
  ====================================================== */
  @post('/tickets')
  async createTicket(@requestBody() body: any) {
    const now = getUnixTimestamp();

    const ticket = await this.ticketRepo.create({
      ticketId: `TKT-${now}`,
      generatedAt: now,
      status: 'open',
      priority: body.priority ?? 'medium',
      source: body.source,
      userType: body.userType,
      tags: body.tags ?? [],
      whatsappNumber: body.whatsappNumber,
      callingNumber: body.callingNumber,
      userName: body.userName,
      language: body.language ?? 'en',
      issueSummary: body.issueSummary,
      attachments: body.attachments ?? [],
      createdAt: now,
    });

    await this.logRepo.create({
      ticketId: ticket.id!,
      action: 'created',
      performedBy: body.source ?? 'system',
      createdAt: now,
    });

    await this.autoAssignAgent(ticket.id!);

    return ticket;
  }

  /* ======================================================
     AUTO ASSIGN SUPPORT AGENT
  ====================================================== */
  private async autoAssignAgent(ticketId: string) {
    const setting = await this.supportSettingRepo.findOne();
    const maxTickets = setting?.maxTicketsPerAgent ?? 10;

    const agents = await this.adminRepo.find({
      where: {
        roleId: SUPPORT_AGENT_ROLE_ID,
        status: 1,
        deleted: false,
      },
    });

    let chosen: any = null;
    let minCount = Infinity;

    for (const agent of agents) {
      const count = await this.ticketRepo.count({
        assignedAdminUserId: agent.id,
        status: {inq: ['open', 'pending']},
      });

      if (count.count < minCount && count.count < maxTickets) {
        minCount = count.count;
        chosen = agent;
      }
    }

    if (!chosen) return;

    await this.ticketRepo.updateById(ticketId, {
      assignedAdminUserId: chosen.id,
    });

    await this.logRepo.create({
      ticketId,
      action: 'assigned',
      to: chosen.id,
      performedBy: 'system',
      createdAt: getUnixTimestamp(),
    });
  }

  /* ======================================================
     MY TICKETS (SUPPORT AGENT)
  ====================================================== */
  @authenticate('jwt')
  @get('/tickets/my')
  async myTickets(
    @inject(SecurityBindings.USER) user: UserProfile,
    @param.query.string('status') status?: string,
  ) {
    return this.ticketRepo.find({
      where: {
        assignedAdminUserId: user.id,
        ...(status ? {status} : {}),
      },
      order: ['createdAt DESC'],
    });
  }

  /* ======================================================
     UPDATE RESOLUTION
  ====================================================== */
  @authenticate('jwt')
  @patch('/tickets/{id}/resolution')
  async updateResolution(
    @param.path.string('id') id: string,
    @requestBody() body: {text: string},
    @inject(SecurityBindings.USER) user: UserProfile,
  ) {
    if (!body.text) {
      throw new HttpErrors.BadRequest('Resolution text required');
    }

    await this.logRepo.create({
      ticketId: id,
      action: 'resolution_added',
      note: body.text,
      performedBy: user.id,
      createdAt: getUnixTimestamp(),
    });

    return {message: 'Resolution updated'};
  }

  /* ======================================================
     UPDATE STATUS
  ====================================================== */
  @authenticate('jwt')
  @patch('/tickets/{id}/status')
  async updateStatus(
    @param.path.string('id') id: string,
    @requestBody() body: {status: 'open' | 'pending' | 'closed'},
    @inject(SecurityBindings.USER) user: UserProfile,
  ) {
    const ticket = await this.ticketRepo.findById(id);
    const now = getUnixTimestamp();

    await this.ticketRepo.updateById(id, {
      status: body.status,
      ...(body.status === 'closed' ? {closedAt: now} : {}),
    });

    await this.logRepo.create({
      ticketId: id,
      action: 'status_changed',
      from: ticket.status,
      to: body.status,
      performedBy: user.id,
      createdAt: now,
    });

    return {message: 'Status updated'};
  }

  /* ======================================================
     ESCALATION MATRIX (SUPER ADMIN)
  ====================================================== */
  @authenticate('jwt')
  @post('/support/escalation-matrix')
  async upsertEscalationMatrix(
    @inject(SecurityBindings.USER) user: UserProfile,
    @requestBody() body: {
      level: 'L1' | 'L2' | 'FOUNDER';
      adminUserIds: string[];
    },
  ) {
    const existing = await this.escalationRepo.findOne({
      where: {level: body.level},
    });

    if (existing) {
      await this.escalationRepo.updateById(existing.id!, {
        adminUserIds: body.adminUserIds,
        updated: getUnixTimestamp(),
      });
      return {message: 'Escalation matrix updated'};
    }

    await this.escalationRepo.create({
      level: body.level,
      adminUserIds: body.adminUserIds,
    });

    return {message: 'Escalation matrix created'};
  }

  @authenticate('jwt')
  @get('/support/escalation-matrix')
  async getEscalationMatrix() {
    return this.escalationRepo.find();
  }

  /* ======================================================
     ESCALATE TICKET
  ====================================================== */
  @authenticate('jwt')
  @patch('/tickets/{id}/escalate')
  async escalateTicket(
    @param.path.string('id') id: string,
    @requestBody() body: {level: 'L1' | 'L2' | 'FOUNDER'},
    @inject(SecurityBindings.USER) user: UserProfile,
  ) {
    const matrix = await this.escalationRepo.findOne({
      where: {level: body.level},
    });

    if (!matrix || !matrix.adminUserIds.length) {
      throw new HttpErrors.BadRequest(
        `No escalation users configured for ${body.level}`,
      );
    }

    await this.ticketRepo.updateById(id, {
      status: 'escalated',
      escalationLevel: body.level,
      escalatedTo: matrix.adminUserIds,
    });

    await this.logRepo.create({
      ticketId: id,
      action: 'escalated',
      to: body.level,
      performedBy: user.id,
      createdAt: getUnixTimestamp(),
    });

    return {
      message: `Ticket escalated to ${body.level}`,
      users: matrix.adminUserIds,
    };
  }

  /* ======================================================
     TICKET HISTORY
  ====================================================== */
  @authenticate('jwt')
  @get('/tickets/{id}/history')
  async ticketHistory(@param.path.string('id') id: string) {
    return this.logRepo.find({
      where: {ticketId: id},
      order: ['createdAt ASC'],
    });
  }

  /* ======================================================
     SUPER ADMIN – AGENT ANALYTICS
  ====================================================== */
  @authenticate('jwt')
  @get('/support/analytics/agents')
  async agentAnalytics() {
    const agents = await this.adminRepo.find({
      where: {
        roleId: SUPPORT_AGENT_ROLE_ID,
        deleted: false,
      },
    });

    const result: any[] = [];

    for (const agent of agents) {
      const tickets = await this.ticketRepo.find({
        where: {assignedAdminUserId: agent.id},
      });

      const responseTimes: number[] = [];
      const resolutionTimes: number[] = [];

      for (const t of tickets) {
        const logs = await this.logRepo.find({
          where: {ticketId: t.id},
          order: ['createdAt ASC'],
        });

        const firstPending = logs.find(
          l => l.action === 'status_changed' && l.to === 'pending',
        );

        if (firstPending) {
          responseTimes.push(firstPending.createdAt - t.createdAt);
        }

        if (t.closedAt) {
          resolutionTimes.push(t.closedAt - t.createdAt);
        }
      }

      result.push({
        agentId: agent.id,
        agentName: agent.name,
        avgResponseTime: this.avg(responseTimes),
        avgResolutionTime: this.avg(resolutionTimes),
        activeTickets: tickets.filter(t =>
          ['open', 'pending'].includes(t.status),
        ).length,
      });
    }

    return result;
  }

  /* ======================================================
     PUSH RESOLUTION TO KNOWLEDGE BASE (SUPER ADMIN)
  ====================================================== */
  @authenticate('jwt')
  @post('/tickets/{id}/push-to-kb')
  async pushToKnowledgeBase(
    @param.path.string('id') id: string,
    @requestBody() body: {resolution: string},
  ) {
    await this.logRepo.create({
      ticketId: id,
      action: 'knowledge_base_added',
      note: body.resolution,
      performedBy: 'superadmin',
      createdAt: getUnixTimestamp(),
    });

    return {message: 'Resolution pushed to knowledge base'};
  }

  /* ======================================================
     UTIL
  ====================================================== */
  private avg(values: number[]) {
    if (!values.length) return 0;
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  }
}
