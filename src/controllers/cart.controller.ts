import { authenticate } from '@loopback/authentication';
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
import { Cart } from '../models';
import { CartRepository } from '../repositories';
import { SecurityBindings, UserProfile } from '@loopback/security';
import { inject } from '@loopback/core';
import { getUnixTimestamp } from '../utils';

export class CartController {
  constructor(
    @repository(CartRepository)
    public cartRepository: CartRepository,
  ) { }

  @post('/carts')
  @response(200, {
    description: 'Cart model instance',
    content: { 'application/json': { schema: getModelSchemaRef(Cart) } },
  })
  @authenticate('jwt')
  async create(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Cart, {
            title: 'NewCart',
            exclude: ['id'],
          }),
        },
      },
    })
    cart: Omit<Cart, 'id'>,
  ): Promise<Cart> {
    cart.userId = currentUser.id;
    cart.status = 1;
    cart.created = getUnixTimestamp();
    return this.cartRepository.create(cart);
  }

  @get('/carts')
  @response(200, {
    description: 'Array of Cart model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Cart, { includeRelations: true }),
        },
      },
    },
  })
  @authenticate('jwt')
  async find(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
  ): Promise<Cart[]> {
    return this.cartRepository.find({
      where: {
        status: 1,
        userId: currentUser.id,
      }
    });
  }



  @get('/carts/{id}')
  @response(200, {
    description: 'Cart model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Cart, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Cart> {
    return this.cartRepository.findById(id);
  }

  @patch('/carts/{id}')
  @response(204, {
    description: 'Cart PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Cart, { partial: true }),
        },
      },
    })
    cart: Cart,
  ): Promise<void> {
    cart.updated = getUnixTimestamp();
    await this.cartRepository.updateById(id, cart);
  }


  @del('/carts/{id}')
  @response(204, {
    description: 'Cart DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.cartRepository.deleteById(id);
  }
}
