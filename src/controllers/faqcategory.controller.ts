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
import { Faqcategory } from '../models';
import { FaqcategoryRepository } from '../repositories';
import { CommonResponse } from './specs/response.spec';
import { CommonRequestBody } from './specs/request.spec';
import { getUnixTimestamp } from '../utils';
import _ from 'lodash';
import { tFaqcategoryFilter } from '../types';

export class FaqcategoryController {
  constructor(
    @repository(FaqcategoryRepository)
    public faqcategoryRepository: FaqcategoryRepository,
  ) { }

  @post('/faqcategories')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    // + prepare data
    let prepareData: any = _.pick(requestBody, ['name'])
    prepareData.status = 1;
    prepareData.created = timestamp;
    // + prepare data
    await this.faqcategoryRepository.create(prepareData);
    let response = {
      message: "Record added successfully."
    };
    return Promise.resolve(response);
  }


  @get('/faqcategories')
  @response(200, CommonResponse)
  async find(
    @param.query.object('filter') filter?: tFaqcategoryFilter,
    @param.query.number('start') start?: number,
    @param.query.number('length') length?: number,
    @param.query.string('searchStr') searchStr?: string,
  ): Promise<any> {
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
    if (searchStr != undefined && searchStr != '') {
      where.name = { like: '%' + searchStr + '%' };
    }
    let totalRecords = await this.faqcategoryRepository.count(where);
    if (totalRecords.count == 0) {
      return response;
    }
    response.totalRecords = totalRecords.count;
    //- add where codition
    let skip = start != undefined ? start : undefined;
    const findRecords = await this.faqcategoryRepository.find({
      where: where,
      limit: length,
      skip: skip
    });
    response.data = findRecords;
    return response;
  }


  @get('/faqcategories/{id}')
  @response(200, CommonResponse)
  async findById(
    @param.path.string('id') id: string,
  ): Promise<object> {
    //+ find record
    const findRecord = await this.faqcategoryRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    //- prepare response
    return Promise.resolve(findRecord);
  }

  @patch('/faqcategories/{id}')
  @response(204, CommonResponse)
  async updateById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    //+ find record
    const findRecord = await this.faqcategoryRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['name']) // prepare updated data.
    prepareData.updated = timestamp;
    await this.faqcategoryRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }

  @patch('/faqcategories/{id}/change-status')
  @response(204, CommonResponse)
  async changeStatus(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<Object> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['status']) // prepare updated data.
    prepareData.updated = timestamp;
    await this.faqcategoryRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }
}
