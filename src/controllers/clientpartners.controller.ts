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
import { Clientpartners } from '../models';
import { ClientpartnersRepository } from '../repositories';

export class ClientpartnersController {
  constructor(
    @repository(ClientpartnersRepository)
    public clientpartnersRepository: ClientpartnersRepository,
  ) { }

  @post('/clientpartners')
  @response(200, {
    description: 'Clientpartners model instance',
    content: { 'application/json': { schema: getModelSchemaRef(Clientpartners) } },
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Clientpartners, {
            title: 'NewClientpartners',
            exclude: ['id'],
          }),
        },
      },
    })
    clientpartners: Omit<Clientpartners, 'id'>,
  ): Promise<Clientpartners> {
    return this.clientpartnersRepository.create(clientpartners);
  }

  @get('/clientpartners/count')
  @response(200, {
    description: 'Clientpartners model count',
    content: { 'application/json': { schema: CountSchema } },
  })
  async count(
    @param.where(Clientpartners) where?: Where<Clientpartners>,
  ): Promise<Count> {
    return this.clientpartnersRepository.count(where);
  }

  @get('/clientpartners')
  @response(200, {
    description: 'Array of client partners in normalized format',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              phone: { type: 'string' },
              email: { type: 'string' },
              companies: { type: 'array', items: { type: 'object' } },
            },
          },
        },
      },
    },
  })
  async find(
    @param.filter(Clientpartners) filter?: Filter<Clientpartners>,
  ): Promise<
    {
      id: string;
      name: string;
      phone: string;
      email?: string;
      companies: any[];
    }[]
  > {
    const results = await this.clientpartnersRepository.find(filter);

    // sanitize + format
    return results.map(cp => ({
      id: cp.id ?? '',
      name: cp.name?.trim() ?? '',
      phone: cp.phone ?? '',
      email: cp.email ?? '',
      companies: Array.isArray(cp.companies) ? cp.companies : [],
    }));
  }




  @get('/clientpartners/{id}')
  @response(200, {
    description: 'Clientpartners model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Clientpartners, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
    @param.filter(Clientpartners, { exclude: 'where' }) filter?: FilterExcludingWhere<Clientpartners>
  ): Promise<Clientpartners> {
    return this.clientpartnersRepository.findById(id, filter);
  }

  @patch('/clientpartners/{id}')
  @response(204, {
    description: 'Clientpartners PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Clientpartners, { partial: true }),
        },
      },
    })
    clientpartners: Clientpartners,
  ): Promise<void> {
    await this.clientpartnersRepository.updateById(id, clientpartners);
  }




}
