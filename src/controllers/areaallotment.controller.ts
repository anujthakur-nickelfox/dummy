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
import { Areaallotment } from '../models';
import { AreaallotmentRepository, AreaRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';

export class AreaallotmentController {
  constructor(
    @repository(AreaallotmentRepository)
    public areaallotmentRepository: AreaallotmentRepository,
    @repository(AreaRepository)
    public areaRepository: AreaRepository,
  ) { }

  @post('/areaallotments')
  @response(200, {
    description: 'Areaallotment model instance',
    content: { 'application/json': { schema: getModelSchemaRef(Areaallotment) } },
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Areaallotment, {
            title: 'NewBankaccount',
            exclude: ['id'],
          }),
        },
      },
    })
    Areaallotment: Omit<Areaallotment, 'id'>,
  ): Promise<Areaallotment> {
    let timestamp = getUnixTimestamp();
    Areaallotment.status = 1;
    Areaallotment.created = timestamp;
    return this.areaallotmentRepository.create(Areaallotment);
  }

  @get('/areaallotments')
  @response(200, {
    description: 'Array of Areaallotment model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Areaallotment, { includeRelations: true }),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<any> {
    let where: any = {
      userId: filter.userId,
    }
    const findAreaallotment = await this.areaallotmentRepository.find({ where: where });
    let include = [
      {
        relation: 'city'
      }
    ]
    let areaallotments: any[] = [];
    for (const iterator of findAreaallotment) {
      let areaallotment = Object.assign({}, iterator);
      let areas = await this.areaRepository.find({
        where: {
          id: { inq: areaallotment.areaIds }
        },
        include: include
      })
      areaallotment.areas = areas;
      areaallotments.push(areaallotment);
    }
    return areaallotments;
  }

  @get('/areaallotments/{id}')
  @response(200, {
    description: 'Areaallotment model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Areaallotment, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Areaallotment> {
    return this.areaallotmentRepository.findById(id);
  }

  @patch('/areaallotments/{id}')
  @response(204, {
    description: 'Areaallotment PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Areaallotment, { partial: true }),
        },
      },
    })
    Areaallotment: Areaallotment,
  ): Promise<void> {
    Areaallotment.updated = getUnixTimestamp();
    await this.areaallotmentRepository.updateById(id, Areaallotment);
  }
}
