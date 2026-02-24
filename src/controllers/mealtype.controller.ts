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
import {Mealtype} from '../models';
import {MealtypeRepository} from '../repositories';

export class MealtypeController {
  constructor(
    @repository(MealtypeRepository)
    public mealtypeRepository : MealtypeRepository,
  ) {}

  @post('/mealtypes')
  @response(200, {
    description: 'Mealtype model instance',
    content: {'application/json': {schema: getModelSchemaRef(Mealtype)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Mealtype, {
            title: 'NewMealtype',
            exclude: ['id'],
          }),
        },
      },
    })
    mealtype: Omit<Mealtype, 'id'>,
  ): Promise<Mealtype> {
    return this.mealtypeRepository.create(mealtype);
  }

  @get('/mealtypes')
  @response(200, {
    description: 'Array of Mealtype model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Mealtype, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.filter(Mealtype) filter?: Filter<Mealtype>,
  ): Promise<Mealtype[]> {
    return this.mealtypeRepository.find(filter);
  }


  @get('/mealtypes/{id}')
  @response(200, {
    description: 'Mealtype model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Mealtype, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Mealtype> {
    return this.mealtypeRepository.findById(id);
  }

  @patch('/mealtypes/{id}')
  @response(204, {
    description: 'Mealtype PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Mealtype, {partial: true}),
        },
      },
    })
    mealtype: Mealtype,
  ): Promise<void> {
    await this.mealtypeRepository.updateById(id, mealtype);
  }

  @del('/mealtypes/{id}')
  @response(204, {
    description: 'Mealtype DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.mealtypeRepository.deleteById(id);
  }
}
