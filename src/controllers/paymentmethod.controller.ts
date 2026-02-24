import {inject} from '@loopback/core';
import {IsolationLevel, repository} from '@loopback/repository';
import {
  HttpErrors,
  get,
  param,
  patch,
  post, requestBody,
  response
} from '@loopback/rest';
import _ from 'lodash';
import {
  PaymentmethodRepository,
} from '../repositories';
import {getUnixTimestamp} from '../utils';
import {CommonRequestBody} from './specs/request.spec';
import {CommonResponse} from './specs/response.spec';
import { Paymentmethod } from '../models';

export class PaymentmethodController {
  constructor(
    @repository(PaymentmethodRepository)
    public paymentmethodRepository: PaymentmethodRepository,
   
  ) { }

  @post('/paymentmethods')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: Omit<Paymentmethod,'id'>,
  ): Promise<object> {
    try {
      let timestamp = getUnixTimestamp();
      let prepareData: any = _.pick(requestBody, ['name', 'type']);
      prepareData.status = 1; // 1 = active
      prepareData.created = timestamp;
      const save = await this.paymentmethodRepository.create(prepareData);
      let response: any = {
        message: 'Record added successfully.',
      };
      return Promise.resolve(response);
    } catch (error) {
      return Promise.reject(error);
    }
  }

  @post('/paymentmethods/saveall')
  @response(200, CommonResponse)
  async saveAll(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<object> {
    const transaction = await this.paymentmethodRepository.dataSource.beginTransaction(
      IsolationLevel.READ_COMMITTED,
    );
    try {
      let timestamp = getUnixTimestamp();
      for (const iterator of requestBody.paymentmethods) {
        if(iterator.id){
          let prepareData: any = _.pick(iterator, ['name', 'type', 'status']);
          prepareData.updated = timestamp;
          await this.paymentmethodRepository.updateById(iterator.id, prepareData, {transaction});
        }else{
          let prepareData: any = _.pick(iterator, ['name', 'type']);
          prepareData.status = 1; // 1 = active
          prepareData.created = timestamp;
          await this.paymentmethodRepository.create(prepareData, {transaction});
        }
      }
      let response: any = {
        message: 'Record saved successfully.',
      };
      transaction.commit();
      return Promise.resolve(response);
    } catch (error) {
      transaction.rollback();
      return Promise.reject(error);
    }
  }

  @get('/paymentmethods')
  @response(200, CommonResponse)
  async find(
  ): Promise<any> {
    let where: any = { status: { inq: [0, 1] } };
    const findRecords = await this.paymentmethodRepository.find({
      where: where
    });
    let response = {
      data: findRecords
    }
    return Promise.resolve(response);
  }

  @patch('/paymentmethods/{id}')
  @response(204, {
    description: 'PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    //+ find record
    const findRecord = await this.paymentmethodRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['name', 'type', 'status']);
    prepareData.updated = timestamp;
    await this.paymentmethodRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }

  @patch('/paymentmethods/{id}/change-status')
  @response(204, {
    description: 'PATCH success',
  })
  async changeStatusById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    //+ find record
    const findRecord = await this.paymentmethodRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['status'])
    prepareData.updated = timestamp;
    await this.paymentmethodRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }
}
