// Uncomment these imports to begin using these cool features!

import { repository } from "@loopback/repository";
import { post, requestBody, param, get } from "@loopback/rest";
import { MeetingsummaryRepository } from "../repositories";
import { getUnixTimestamp } from "../utils";
import { authenticate } from "@loopback/authentication";
import { inject } from "@loopback/core";
import { SecurityBindings, UserProfile } from "@loopback/security";

// import {inject} from '@loopback/core';


export class MeetingSummaryController {
  constructor(
    @repository(MeetingsummaryRepository)
    public repo: MeetingsummaryRepository,
  ) {}

  // ➕ Add summary
  @post('/meeting-summaries')
  @authenticate('jwt')
  async create(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @requestBody() body: any) {
    return this.repo.create({
      ...body,
      createdBy:currentUser.name,
      createdAt: getUnixTimestamp(),
    });
  }

  @get('/meeting-summaries')
  async list(
    @param.query.string('entityType') entityType: string,
    @param.query.string('entityId') entityId: string,
    @param.query.number('from') from?: number,
    @param.query.number('to') to?: number,
  ) {
    const where: any = { entityType, entityId };

    if (from || to) {
      where.meetingDate = {};
      if (from) where.meetingDate.gte = from;
      if (to) where.meetingDate.lte = to;
    }

    return this.repo.find({
      where,
      order: ['meetingDate DESC'],
    });
  }
}