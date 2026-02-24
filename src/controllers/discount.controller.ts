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
import {Discount} from '../models';
import {DiscountRepository} from '../repositories';
import { getUnixTimestamp } from '../utils';

export class DiscountController {
  constructor(
    @repository(DiscountRepository)
    public discountRepository : DiscountRepository,
  ) {}

  @post('/discounts')
  @response(200, {
    description: 'Discount model instance',
    content: {'application/json': {schema: getModelSchemaRef(Discount)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Discount, {
            title: 'NewUsersprofile',
            exclude: ['id'],
          }),
        },
      },
    })
    discount: Omit<Discount, 'id'>,
  ): Promise<Discount> {
    let timestamp = getUnixTimestamp();
    discount.status = 1;
    discount.created = timestamp;
    return this.discountRepository.create(discount);
  }

  @get('/discounts')
  @response(200, {
    description: 'Array of Discount model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Discount, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Discount[]> {
    let where: any = {
      status: { inq: [0, 1] }
    }
    if(filter && filter.userId){
      where.userId = filter.userId;
    }
    return this.discountRepository.find({where: where});
  }

  @get('/discounts/{id}')
  @response(200, {
    description: 'Discount model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Discount, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Discount> {
    return this.discountRepository.findById(id);
  }

  @patch('/discounts/{id}')
  @response(204, {
    description: 'Discount PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Discount, {partial: true}),
        },
      },
    })
    discount: Discount,
  ): Promise<void> {
    discount.updated = getUnixTimestamp();
    await this.discountRepository.updateById(id, discount);
  }

  @del('/discounts/{id}')
  @response(204, {
    description: 'Discount DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.discountRepository.deleteById(id);
  }

}
