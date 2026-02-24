import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  Where,
  repository,
} from '@loopback/repository';
import {
  post,
  get,
  patch,
  del,
  param,
  requestBody,
  response,
} from '@loopback/rest';
import { PartnerleadRepository } from '../repositories';
import { Partnerlead } from '../models';
import { getUnixTimestamp } from '../utils';

export class PartnerLeadsController {
  constructor(
    @repository(PartnerleadRepository)
    public partnerLeadRepository: PartnerleadRepository,
  ) {}

  // =========================
  // CREATE PARTNER LEAD
  // =========================
  @post('/partner-leads')
  @response(200, {
    description: 'PartnerLead model instance',
    content: {'application/json': {schema: {'x-ts-type': Partnerlead}}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['name', 'whatsappNumber'],
          },
        },
      },
    })
    data: Omit<Partnerlead, 'id'>,
  ): Promise<Partnerlead> {
    const now = getUnixTimestamp();
    return this.partnerLeadRepository.create({
      ...data,
      created: now,
      updated: now,
    });
  }

  // =========================
  // LIST + FILTER + SORT
  // =========================
  @get('/partner-leads')
  @response(200, {
    description: 'Array of Partner Leads',
  })
  async find(
    @param.query.string('status') status?: string,
    @param.query.string('sort') sort?: 'recent' | 'upcomingMeeting',
    @param.filter(Partnerlead) filter?: Filter<Partnerlead>,
  ): Promise<Partnerlead[]> {
    const where: Where<Partnerlead> = {};

    if (status) {
      where.status = status;
    }

    let order: string[] = ['created DESC'];

    if (sort === 'upcomingMeeting') {
      order = ['meetingDate ASC'];
    }

    return this.partnerLeadRepository.find({
      ...filter,
      where,
      order,
    });
  }

  // =========================
  // COUNT
  // =========================
  @get('/partner-leads/count')
  @response(200, {
    description: 'PartnerLead count',
    content: {'application/json': {schema: CountSchema}},
  })
  async count(
    @param.where(Partnerlead) where?: Where<Partnerlead>,
  ): Promise<Count> {
    return this.partnerLeadRepository.count(where);
  }

  // =========================
  // GET BY ID
  // =========================
  @get('/partner-leads/{id}')
  @response(200, {
    description: 'PartnerLead model instance',
  })
  async findById(
    @param.path.string('id') id: string,
    @param.filter(Partnerlead, {exclude: 'where'})
    filter?: FilterExcludingWhere<Partnerlead>,
  ): Promise<Partnerlead> {
    return this.partnerLeadRepository.findById(id, filter);
  }

  // =========================
  // UPDATE BY ID
  // =========================
  @patch('/partner-leads/{id}')
  @response(204, {
    description: 'PartnerLead PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: {'x-ts-type': Partnerlead},
        },
      },
    })
    data: Partial<Partnerlead>,
  ): Promise<void> {
    await this.partnerLeadRepository.updateById(id, {
      ...data,
      updated: getUnixTimestamp(),
    });
  }

  // =========================
  // DELETE (SOFT RECOMMENDED)
  // =========================
  @del('/partner-leads/{id}')
  @response(204, {
    description: 'PartnerLead DELETE success',
  })
  async deleteById(
    @param.path.string('id') id: string,
  ): Promise<void> {
    await this.partnerLeadRepository.deleteById(id);
  }
}
