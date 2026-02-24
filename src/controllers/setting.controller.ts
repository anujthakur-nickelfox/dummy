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
import { authenticate } from '@loopback/authentication';
import { SettingRepository } from '../repositories';
import { CommonResponse } from './specs/response.spec';
import { SettingService } from '../services';
import { tSettingFilter } from '../types';
import { CommonRequestBody } from './specs/request.spec';
import { inject, service } from '@loopback/core';
export class SettingController {
  constructor(
    @repository(SettingRepository)
    public settingRepository: SettingRepository,
    @service(SettingService)
    public settingService: SettingService,
  ) { }

  @post('/settings')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {

    try {
      await this.settingService.saveSettings(requestBody); // save settings function call
      let response = {
        message: "Record updated successfully."
      };
      return Promise.resolve(response);
    } catch (error) {
      return Promise.reject(error);
    }
  }

  @get('/settings')
  @response(200, CommonResponse)
  async find(
    @param.query.object('filter') filter?: tSettingFilter,
  ): Promise<any> {
    let settingData = await this.settingService.getSettings(filter); // call function to get settings
    return settingData;
  }
}
