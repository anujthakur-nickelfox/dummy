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
import { Address } from '../models';
import { AddressRepository } from '../repositories';
import { TokenService, authenticate } from '@loopback/authentication';
import { inject, service } from '@loopback/core';
import { SecurityBindings, UserProfile } from '@loopback/security';
import { getUnixTimestamp } from '../utils';

export class AddressController {
  constructor(
    @repository(AddressRepository)
    public addressRepository: AddressRepository,
  ) { }

  @post('/addresses')
  @response(200, {
    description: 'Address model instance',
    content: { 'application/json': { schema: getModelSchemaRef(Address) } },
  })
  @authenticate('jwt')
  async create(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Address, {
            title: 'NewAddress',
            exclude: ['id'],
          }),
        },
      },
    })
    address: Omit<Address, 'id'>,
  ): Promise<Address> {
    address.userId = currentUser.id;
    address.status = 1;
    return this.addressRepository.create(address);
  }

  @get('/addresses')
  @response(200, {
    description: 'Array of Address model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Address, { includeRelations: true }),
        },
      },
    },
  })
  @authenticate('jwt')
  async find(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.filter(Address) filter?: any,
  ): Promise<Address[]> {
    let where: any = {
      status: 1,
      userId: currentUser.id,
    }
    if (filter && filter.userId) {
      where.userId = filter.userId;
    }
    if (filter && filter.type) {
      where.type = filter.type;
    }
    // if (filter && filter.roleId) {
    //   where.roleId = filter.roleId;
    // }
    return this.addressRepository.find({ where: where });
  }


  @get('/addresses/{id}')
  @response(200, {
    description: 'Address model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Address, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Address> {
    return this.addressRepository.findById(id);
  }

  @patch('/addresses/{id}')
  @response(204, {
    description: 'Address PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Address, { partial: true }),
        },
      },
    })
    address: Address,
  ): Promise<void> {
    address.updated = getUnixTimestamp();
    await this.addressRepository.updateById(id, address);
  }


  @del('/addresses/{id}')
  @response(204, {
    description: 'Address DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.addressRepository.deleteById(id);
  }
}
