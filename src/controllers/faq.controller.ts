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
  HttpErrors,
} from '@loopback/rest';
import { Faq } from '../models';
import { FaqRepository } from '../repositories';
import { CommonRequestBody } from './specs/request.spec';
import { CommonResponse } from './specs/response.spec';
import { getUnixTimestamp } from '../utils';
import _ from 'lodash';
import { tFaqFilter } from '../types';

export class FaqController {
  constructor(
    @repository(FaqRepository)
    public faqRepository: FaqRepository,
  ) { }

  @post('/faqs')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<object> {
    let timestamp = getUnixTimestamp();
    // + prepare data
    let record: any = _.pick(requestBody, ['question', 'answer', 'faqcategoryId'])
    record.status = 1;
    record.created = timestamp;
    // + prepare data
    await this.faqRepository.create(record);
    let response = {
      message: "Record added successfully."
    };
    return Promise.resolve(response);
  }


  @get('/faqs')
  @response(200, CommonResponse)
  async find(
    @param.query.object('filter') filter?: tFaqFilter,
    @param.query.number('start') start?: number,
    @param.query.number('length') length?: number,
    @param.query.string('searchStr') searchStr?: string,
  ): Promise<object> {
    let records: any = [];
    let response = {
      data: records,
      totalRecords: 0
    };
    //+ add where codition
    let where: any = {}
    where.status = { inq: [1] };
    if (filter?.status != undefined) {
      where.status = filter.status
    }
    if (filter?.faqcategoryId != undefined) {
      where.faqcategoryId = filter.faqcategoryId
    }
    if (searchStr != undefined && searchStr != '') {
      where.name = { like: '%' + searchStr + '%' };
    }
    let totalRecords = await this.faqRepository.count(where);
    if (totalRecords.count == 0) {
      return response;
    }
    response.totalRecords = totalRecords.count;
    //- add where codition
    let skip = start != undefined ? start : undefined;
    const findRecords = await this.faqRepository.find({
      where: where,
      limit: length,
      skip: skip
    });
    response.data = findRecords;
    return response;
  }


  @get('/faqs/{id}')
  @response(200, CommonResponse)
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Faq> {
    //+ find record
    const findRecord = await this.faqRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    //- prepare response
    return Promise.resolve(findRecord);
  }

  @patch('/faqs/{id}')
  @response(204, CommonResponse)
  async updateById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    //+ find record
    const findRecord = await this.faqRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['question', 'answer', 'faqcategoryId']) // prepare updated data.
    prepareData.updated = timestamp;
    await this.faqRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }


  @patch('/faqs/{id}/change-status')
  @response(204, CommonResponse)
  async changeStatus(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<Object> {
    let timestamp = getUnixTimestamp();
    //+ find record
    const findRecord = await this.faqRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['status']) // prepare updated data.
    prepareData.updated = timestamp;
    await this.faqRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }
}
