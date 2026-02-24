import { repository } from '@loopback/repository';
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
  BannerRepository,
} from '../repositories';
import { getBannerDirectory, getTempDirectory, getUnixTimestamp, moveNewDir } from '../utils';
import { CommonRequestBody } from './specs/request.spec';
import { CommonResponse } from './specs/response.spec';

export class BannerController {
  constructor(
    @repository(BannerRepository)
    public bannerRepository: BannerRepository,

  ) { }

  @post('/banners')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<object> {
    try {
      let timestamp = getUnixTimestamp();
      let oldPath = process.env.DOC_RELATIVE_PATH + getTempDirectory() + requestBody.mediaName;
      let newDir = process.env.DOC_RELATIVE_PATH + getBannerDirectory();
      let newPath = newDir + requestBody.mediaName;
      moveNewDir(oldPath, newDir, newPath);
      let prepareData: any = _.pick(requestBody, ['mediaName']);
      prepareData.status = 1; // 1 = active
      prepareData.created = timestamp;
      const save = await this.bannerRepository.create(prepareData);
      let response: any = {
        message: 'Record added successfully.',
      };
      return Promise.resolve(response);
    } catch (error) {
      return Promise.reject(error);
    }
  }


  @get('/banners')
  @response(200, CommonResponse)
  async find(
  ): Promise<any> {
    let banners: any[] = [];
    let where: any = { status: { inq: [0, 1] } };
    const findRecords = await this.bannerRepository.find({
      where: where
    });
    for (const iterator of findRecords) {
      let banner: any = Object.assign({}, iterator);
      banner.src = process.env.DOC_ABSOLUTE_PATH + getBannerDirectory() + iterator.mediaName;
      banners.push(banner);
    }
    let response = {
      data: banners
    }
    return Promise.resolve(response);
  }

  @patch('/banners/{id}')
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
    const findRecord = await this.bannerRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let oldPath = process.env.DOC_RELATIVE_PATH + getTempDirectory() + requestBody.mediaName;
    let newDir = process.env.DOC_RELATIVE_PATH + getBannerDirectory();
    let newPath = newDir + requestBody.mediaName;
    moveNewDir(oldPath, newDir, newPath);
    let prepareData: any = _.pick(requestBody, ['mediaName']);
    prepareData.updated = timestamp;
    await this.bannerRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }

  @patch('/banners/{id}/change-status')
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
    const findRecord = await this.bannerRepository.findById(id);
    if (!findRecord) {
      throw new HttpErrors.NotFound('Record not found.');
    }
    //- find record
    let prepareData: any = _.pick(requestBody, ['status'])
    prepareData.updated = timestamp;
    await this.bannerRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }
}
