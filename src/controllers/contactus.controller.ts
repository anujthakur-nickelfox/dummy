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
import {Contactus} from '../models';
import {ContactusRepository} from '../repositories';

export class ContactusController {
  constructor(
    @repository(ContactusRepository)
    public contactusRepository : ContactusRepository,
  ) {}

  @post('/contactuses')
  @response(200, {
    description: 'Contactus model instance',
    content: {'application/json': {schema: getModelSchemaRef(Contactus)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Contactus, {
            title: 'NewContactus',
            exclude: ['id'],
          }),
        },
      },
    })
    contactus: Omit<Contactus, 'id'>,
  ): Promise<Contactus> {
    return this.contactusRepository.create(contactus);
  }


  @get('/contactuses')
  @response(200, {
    description: 'Array of Contactus model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Contactus, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.filter(Contactus) filter?: Filter<Contactus>,
  ): Promise<Contactus[]> {
    return this.contactusRepository.find(filter);
  }

  @get('/contactuses/{id}')
  @response(200, {
    description: 'Contactus model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Contactus, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Contactus> {
    return this.contactusRepository.findById(id);
  }

  @patch('/contactuses/{id}')
  @response(204, {
    description: 'Contactus PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Contactus, {partial: true}),
        },
      },
    })
    contactus: Contactus,
  ): Promise<void> {
    await this.contactusRepository.updateById(id, contactus);
  }


  @del('/contactuses/{id}')
  @response(204, {
    description: 'Contactus DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.contactusRepository.deleteById(id);
  }
}
