import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  IsolationLevel,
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
import { Fee } from '../models';
import { FeeRepository } from '../repositories';
import { CommonResponse } from './specs/response.spec';
import { CommonRequestBody } from './specs/request.spec';
import { getUnixTimestamp } from '../utils';
import _ from 'lodash';

export class FeeController {
  constructor(
    @repository(FeeRepository)
    public feeRepository: FeeRepository,
  ) { }

  @post('/fees')
  @response(200, CommonResponse)
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Fee, {
            title: 'NewFee',
            exclude: ['id'],
          }),
        },
      },
    })
    requestBody: Fee,
  ): Promise<void> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['noOfTokens', 'deliveryFee', 'packagingFee']);
    prepareData.updated = timestamp;
    await this.feeRepository.create(prepareData);
    let response: any = {
      message: 'Record added successfully.',
    };
    return Promise.resolve(response);
  }


  @post('/fees/saveall')
  @response(200, CommonResponse)
  async saveAll(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<object> {
    
    try {
      let timestamp = getUnixTimestamp();
      if(requestBody.govtTaxes){
        const findGovtTaxes = await this.feeRepository.findOne({ where: { type: 1}});
        if(findGovtTaxes){
          await this.feeRepository.updateById(findGovtTaxes.id, {govtTaxes: requestBody.govtTaxes});
        }else{
          await this.feeRepository.create({govtTaxes: requestBody.govtTaxes, type: 1, status: 1, created: timestamp});
        }
      }
      for (const iterator of requestBody.fees) {
        let prepareData: any = _.pick(iterator, ['noOfTokens', 'deliveryFee', 'packagingFee']);
        prepareData.type = 0;
        if (iterator.id && iterator.id != '') {
          prepareData.updated = timestamp;
          await this.feeRepository.updateById(iterator.id, prepareData);
        } else {
          prepareData.status = 1; // 1 = active
          prepareData.created = timestamp;
          await this.feeRepository.create(prepareData);
        }
      }
      let response: any = {
        message: 'Record saved successfully.',
      };
      return Promise.resolve(response);
    } catch (error) {
      return Promise.reject(error);
    }
  }

  @get('/fees')
  @response(200, {
    description: 'Array of Fee model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Fee, { includeRelations: true }),
        },
      },
    },
  })
  async find(
    @param.filter(Fee) filter?: Filter<Fee>,
  ): Promise<Fee[]> {
    const findGovtTaxes = await this.feeRepository.findOne({ where: { type: 1}});
    const findActiveFees = await this.feeRepository.find({ where: { status: 1, type: 0}});
    let response: any = {
      data: {
        govtTaxes: findGovtTaxes? findGovtTaxes.govtTaxes : 0,
        fees: findActiveFees
      }
    }
    return response;
  }

  @get('/fees/{id}')
  @response(200, {
    description: 'Fee model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Fee, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Fee> {
    return this.feeRepository.findById(id);
  }

  @patch('/fees/{id}')
  @response(204, {
    description: 'Fee PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Fee, { partial: true }),
        },
      },
    })
    requestBody: Fee,
  ): Promise<void> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['noOfTokens', 'deliveryFee', 'packagingFee']);
    prepareData.updated = timestamp;
    await this.feeRepository.updateById(id, prepareData);
  }

  @del('/fees/{id}')
  @response(204, {
    description: 'Fee DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.feeRepository.deleteById(id);
  }
}
