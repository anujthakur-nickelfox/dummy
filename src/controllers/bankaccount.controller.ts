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
import { Bankaccount } from '../models';
import { BankaccountRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';

export class BankaccountController {
  constructor(
    @repository(BankaccountRepository)
    public bankaccountRepository: BankaccountRepository,
  ) { }

  @post('/bankaccounts')
  @response(200, {
    description: 'Bankaccount model instance',
    content: {'application/json': {schema: getModelSchemaRef(Bankaccount)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Bankaccount, {
            title: 'NewBankaccount',
            exclude: ['id'],
          }),
        },
      },
    })
    Bankaccount: Omit<Bankaccount, 'id'>,
  ): Promise<Bankaccount> {
    let timestamp = getUnixTimestamp();
    Bankaccount.status = 1;
    Bankaccount.created = timestamp;
    return this.bankaccountRepository.create(Bankaccount);
  }

  @get('/bankaccounts')
  @response(200, {
    description: 'Array of Bankaccount model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Bankaccount, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Bankaccount[]> {
    let where: any = {
      userId: filter.userId,
    }
    return this.bankaccountRepository.find({where: where});
  }

  @get('/bankaccounts/{id}')
  @response(200, {
    description: 'Bankaccount model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Bankaccount, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Bankaccount> {
    return this.bankaccountRepository.findById(id);
  }

  @patch('/bankaccounts/{id}')
  @response(204, {
    description: 'Bankaccount PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Bankaccount, {partial: true}),
        },
      },
    })
    Bankaccount: Bankaccount,
  ): Promise<void> {
    Bankaccount.updated = getUnixTimestamp();
    await this.bankaccountRepository.updateById(id, Bankaccount);
  }
}
