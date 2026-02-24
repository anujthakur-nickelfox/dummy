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
import {Area} from '../models';
import {AreaRepository} from '../repositories';
import { getUnixTimestamp } from '../utils';
import { CommonRequestBody } from './specs/request.spec';
import _ from 'lodash';

export class AreaController {
  constructor(
    @repository(AreaRepository)
    public areaRepository : AreaRepository,
  ) {}

  @post('/areas')
  @response(200, {
    description: 'Area model instance',
    content: {'application/json': {schema: getModelSchemaRef(Area)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Area, {
            title: 'NewArea',
            exclude: ['id'],
          }),
        },
      },
    })
    area: Omit<Area, 'id'>,
  ): Promise<Area> {
    area.created = getUnixTimestamp();
    area.status = 1;
    return this.areaRepository.create(area);
  }

  @get('/areas')
  @response(200, {
    description: 'Array of Area model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Area, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Area[]> {
    let where: any = {
      status: 1,
    }
    if(filter?.cityId){
      where.cityId = filter?.cityId
    }
    return this.areaRepository.find({
      where: where
    });
  }

  @get('/areas/{id}')
  @response(200, {
    description: 'Area model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Area, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Area> {
    return this.areaRepository.findById(id);
  }

  @patch('/areas/{id}')
  @response(204, {
    description: 'Area PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Area, {partial: true}),
        },
      },
    })
    area: Area,
  ): Promise<void> {
    area.updated = getUnixTimestamp();
    await this.areaRepository.updateById(id, area);
  }

  @del('/areas/{id}')
  @response(204, {
    description: 'Area DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.areaRepository.deleteById(id);
  }

  @patch('/areas/{id}/change-status')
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
    await this.areaRepository.updateById(id, prepareData);
  }
}
