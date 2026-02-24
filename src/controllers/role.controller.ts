import {
  repository
} from '@loopback/repository';
import {
  HttpErrors,
  get,
  param,
  patch,
  post,
  requestBody,
  response
} from '@loopback/rest';
import _ from 'lodash';
import { RoleRepository } from '../repositories';
import { tRoleFilter } from '../types';
import { getUnixTimestamp } from '../utils';
import { CommonRequestBody } from './specs/request.spec';
import { CommonResponse } from './specs/response.spec';

export class RoleController {
  constructor(
    @repository(RoleRepository)
    public roleRepository: RoleRepository,
  ) { }

  @post('/roles')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    // + prepare data
    let prepareData: any = {
      name: requestBody.name,
      status: 1,
      deletable: 1,
      editable: 1,
      type:requestBody.type,
      created: timestamp
    }
    // prepareData.permissions = JSON.stringify(requestBody.permissions);
    // + prepare data
    await this.roleRepository.create(prepareData);
    let response = {
      message: "Record added successfully."
    };
    return Promise.resolve(response);
  }

  @get('/roles')
  @response(200, CommonResponse)
  async find(
    @param.query.object('filter') filter?: tRoleFilter,
    @param.query.string('searchStr') searchStr?: string,
  ): Promise<object> {

    //+ add where codition
    let where: any = {}
    //- add where codition
    // where.status = 1;
    // where.visibility = 1;
    // if (filter?.status != undefined) {
    //   where.status = filter.status
    // }
    // if (searchStr != undefined && searchStr != '') {
    //   where.name = { like: '%' + searchStr + '%' };
    // }
    const findRecords = await this.roleRepository.find({
      where: where
    });
    let records: any[] = []
    for (const iterator of findRecords) {
      let record = Object.assign({}, iterator)
      // record.permissions = JSON.parse(record.permissions);
      records.push(record)
    }
    let response = {
      data: records
    }
    //- prepare response
    return Promise.resolve(response);
  }

  @get('/roles/{type}')
  @response(200, CommonResponse)
  async findById(
    @param.path.number('type') type: number,
  ): Promise<any> {
    const findRole = await this.roleRepository.findOne({
      where: {
        type: type
      }
    });
    if (!findRole) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    let record = Object.assign({}, findRole)
    record.permissions = JSON.parse(record.permissions);
    return record;
  }

  @patch('/roles/{type}')
  @response(204, CommonResponse)
  async updateById(
    @param.path.number('type') type: number,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    //+ find record
    const findRecord = await this.roleRepository.findOne({
      where: {
        type: type
      }
    });
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['name']) // prepare updated data.
    prepareData.permissions = JSON.stringify(requestBody.permissions);
    prepareData.updated = timestamp;
    await this.roleRepository.updateAll(prepareData, { type: type });
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }

  @patch('/roles/{type}/change-status')
  @response(204, {
    description: 'Role PATCH success',
  })
  async changeStatusById(
    @param.path.number('type') type: number,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    //+ find record
    const findRecord = await this.roleRepository.findOne({
      where: {
        type: type
      }
    });
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['status']) // prepare updated data.
    prepareData.updated = timestamp;
    await this.roleRepository.updateAll(prepareData, { type: type });
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }
}
