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
import {Contracts} from '../models';
import {ContractsRepository} from '../repositories';

export class ContractsController {
  constructor(
    @repository(ContractsRepository)
    public contractsRepository : ContractsRepository,
  ) {}

  @post('/contracts')
  @response(200, {
    description: 'Contracts model instance',
    content: {'application/json': {schema: getModelSchemaRef(Contracts)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Contracts, {
            title: 'NewContracts',
            exclude: ['id'],
          }),
        },
      },
    })
    contracts: Omit<Contracts, 'id'>,
  ): Promise<Contracts> {
    return this.contractsRepository.create(contracts);
  }

  @get('/contracts/count')
  @response(200, {
    description: 'Contracts model count',
    content: {'application/json': {schema: CountSchema}},
  })
  async count(
    @param.where(Contracts) where?: Where<Contracts>,
  ): Promise<Count> {
    return this.contractsRepository.count(where);
  }

  @get('/contracts')
  @response(200, {
    description: 'Array of Contracts model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Contracts, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.filter(Contracts) filter?: Filter<Contracts>,
  ): Promise<Contracts[]> {
    return this.contractsRepository.find(filter);
  }

  @patch('/contracts')
  @response(200, {
    description: 'Contracts PATCH success count',
    content: {'application/json': {schema: CountSchema}},
  })
  async updateAll(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Contracts, {partial: true}),
        },
      },
    })
    contracts: Contracts,
    @param.where(Contracts) where?: Where<Contracts>,
  ): Promise<Count> {
    return this.contractsRepository.updateAll(contracts, where);
  }

  @get('/contracts/{id}')
  @response(200, {
    description: 'Contracts model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Contracts, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
    @param.filter(Contracts, {exclude: 'where'}) filter?: FilterExcludingWhere<Contracts>
  ): Promise<Contracts> {
    return this.contractsRepository.findById(id, filter);
  }

  @patch('/contracts/{id}')
  @response(204, {
    description: 'Contracts PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Contracts, {partial: true}),
        },
      },
    })
    contracts: Contracts,
  ): Promise<void> {
    await this.contractsRepository.updateById(id, contracts);
  }

  @put('/contracts/{id}')
  @response(204, {
    description: 'Contracts PUT success',
  })
  async replaceById(
    @param.path.string('id') id: string,
    @requestBody() contracts: Contracts,
  ): Promise<void> {
    await this.contractsRepository.replaceById(id, contracts);
  }

  @del('/contracts/{id}')
  @response(204, {
    description: 'Contracts DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.contractsRepository.deleteById(id);
  }
}
