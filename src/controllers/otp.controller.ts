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
import { OtplessService, SettingService } from '../services';
import { tSettingFilter } from '../types';
import { CommonRequestBody } from './specs/request.spec';
import { inject, service } from '@loopback/core';
export class OtpController {
  constructor(
    @service(OtplessService)
    public otplessService: OtplessService,
  ) { }

  @post('/otp/resend')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    return this.otplessService.resendOTP(requestBody);
  }
}
