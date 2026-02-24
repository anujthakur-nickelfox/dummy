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
import {Leave} from '../models';
import {LeaveRepository} from '../repositories';
import { getUnixTimestamp } from '../utils';
import { CommonRequestBody } from './specs/request.spec';
import _ from 'lodash';

export class LeaveController {
  constructor(
    @repository(LeaveRepository)
    public leaveRepository : LeaveRepository,
  ) {}
  
  @post('/leaves')
  @response(200, {
    description: 'Leave model instance',
    content: {'application/json': {schema: getModelSchemaRef(Leave)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Leave, {
            title: 'NewBankaccount',
            exclude: ['id'],
          }),
        },
      },
    })
    leave: Omit<Leave, 'id'>,
  ): Promise<Leave> {
    let timestamp = getUnixTimestamp();
    leave.status = 1;
    leave.created = timestamp;
    return this.leaveRepository.create(leave);
  }

  @get('/leaves')
  @response(200, {
    description: 'Array of Leave model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Leave, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Leave[]> {
    let where: any = {
      status: { inq: [0, 1] }
    };
    if(filter && filter.userId){
      where.userId = filter.userId;
    }
    return this.leaveRepository.find({where: where});
  }

  @get('/leaves/{id}')
  @response(200, {
    description: 'Leave model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Leave, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Leave> {
    return this.leaveRepository.findById(id);
  }

  @patch('/leaves/{id}')
  @response(204, {
    description: 'Leave PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Leave, {partial: true}),
        },
      },
    })
    leave: Leave,
  ): Promise<void> {
    leave.updated = getUnixTimestamp();
    await this.leaveRepository.updateById(id, Leave);
  }

  @patch('/leaves/{id}/change-status')
  @response(204, {
    description: 'PATCH success',
  })
  async changeStatusById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['status'])
    prepareData.updated = timestamp;
    await this.leaveRepository.updateById(id, prepareData);
  }
}
