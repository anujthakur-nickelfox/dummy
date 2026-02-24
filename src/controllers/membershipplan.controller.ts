import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  repository,
  Where,
} from '@loopback/repository';
import {
  post,
  param,
  get,
  getModelSchemaRef,
  patch,
  put,
  del,
  requestBody,
  response,
} from '@loopback/rest';
import {Membershipplan} from '../models';
import {MembershipplanRepository} from '../repositories';
import { CommonResponse } from './specs/response.spec';
import { getUnixTimestamp } from '../utils';

export class MembershipplanController {
  constructor(
    @repository(MembershipplanRepository)
    public membershipplanRepository : MembershipplanRepository,
  ) {}

  @post('/membershipplans')
  @response(200, {
    description: 'Membershipplan model instance',
    content: {'application/json': {schema: getModelSchemaRef(Membershipplan)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Membershipplan, {
            title: 'NewMembershipplan',
            exclude: ['id'],
          }),
        },
      },
    })
    membershipplan: Omit<Membershipplan, 'id'>,
  ): Promise<Membershipplan> {
    let timestamp = getUnixTimestamp();
    membershipplan.status = 1;
    membershipplan.created = timestamp;
    return this.membershipplanRepository.create(membershipplan);
  }

  @get('/membershipplans')
  @response(200, CommonResponse)
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<any> {
    let response: any = {
      data: []
    }
    let where: any = {
      status: 1
    }
    if (filter?.status != undefined ) {
      where.status = filter?.status
    }
    response.data = await this.membershipplanRepository.find({
      where: where
    });
    return response;
  }

  @get('/membershipplans/{id}')
  @response(200, {
    description: 'Membershipplan model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Membershipplan, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Membershipplan> {
    return this.membershipplanRepository.findById(id);
  }

  @patch('/membershipplans/{id}')
  @response(204, {
    description: 'Membershipplan PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Membershipplan, {partial: true}),
        },
      },
    })
    membershipplan: Membershipplan,
  ): Promise<void> {
    membershipplan.updated = getUnixTimestamp();
    await this.membershipplanRepository.updateById(id, membershipplan);
  }

  @del('/membershipplans/{id}')
  @response(204, {
    description: 'Category DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.membershipplanRepository.deleteById(id);
  }
}
