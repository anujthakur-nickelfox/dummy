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
import {Cuisine} from '../models';
import {CuisineRepository} from '../repositories';
import { getUnixTimestamp } from '../utils';

export class CuisineController {
  constructor(
    @repository(CuisineRepository)
    public cuisineRepository : CuisineRepository,
  ) {}

  @post('/cuisines')
  @response(200, {
    description: 'Cuisine model instance',
    content: {'application/json': {schema: getModelSchemaRef(Cuisine)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Cuisine, {
            title: 'NewUsersprofile',
            exclude: ['id'],
          }),
        },
      },
    })
    cuisine: Omit<Cuisine, 'id'>,
  ): Promise<Cuisine> {
    let timestamp = getUnixTimestamp();
    cuisine.status = 1;
    cuisine.created = timestamp;
    return this.cuisineRepository.create(cuisine);
  }

  @get('/cuisines')
  @response(200, {
    description: 'Array of Cuisine model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Cuisine, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Cuisine[]> {
    let where: any = {
      status: { inq: [0, 1] }
    }
    if(filter && filter.userId){
      where.userId = filter.userId;
    }
    if(filter && filter.categoryId){
      where.categoryId = filter.categoryId;
    }
    return this.cuisineRepository.find({where: where});
  }

  @get('/cuisines/{id}')
  @response(200, {
    description: 'Cuisine model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Cuisine, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Cuisine> {
    return this.cuisineRepository.findById(id);
  }

  @patch('/cuisines/{id}')
  @response(204, {
    description: 'Cuisine PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Cuisine, {partial: true}),
        },
      },
    })
    cuisine: Cuisine,
  ): Promise<void> {
    cuisine.updated = getUnixTimestamp();
    await this.cuisineRepository.updateById(id, cuisine);
  }

  @del('/cuisines/{id}')
  @response(204, {
    description: 'Cuisine DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.cuisineRepository.deleteById(id);
  }

}
