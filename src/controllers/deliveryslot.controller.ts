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
  HttpErrors,
} from '@loopback/rest';
import { Deliveryslot } from '../models';
import { ChefdeliveryslotRepository, DeliveryslotRepository, MealtypeRepository } from '../repositories';
import { CommonResponse } from './specs/response.spec';
import { CommonRequestBody } from './specs/request.spec';
import { getUnixTimestamp } from '../utils';
import _ from 'lodash';

export class DeliveryslotController {
  constructor(
    @repository(DeliveryslotRepository)
    public deliveryslotRepository: DeliveryslotRepository,
    @repository(MealtypeRepository)
    public mealtypeRepository: MealtypeRepository,
    @repository(ChefdeliveryslotRepository)
    public chefdeliveryRepository:ChefdeliveryslotRepository
  ) { }

  @post('/deliveryslots')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['startTime', 'endTime', 'mealtypeId','chefId','slotId','date']);
    prepareData.status = 1; // 1 = active
    prepareData.created = timestamp;
    const save = prepareData.chefId ? await this.chefdeliveryRepository.create(prepareData)  : await this.deliveryslotRepository.create(prepareData);
    let response: any = {
      message: 'Record added successfully.',
    };
    return Promise.resolve(response);
  }

  @post('/deliveryslots/saveall')
  @response(200, CommonResponse)
  async saveAll(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<object> {
    
    try {
      let timestamp = getUnixTimestamp();
      for (const iterator of requestBody.deliveryslots) {
        let prepareData: any = _.pick(requestBody, ['startTime', 'endTime', 'mealtypeId']);
        if (iterator.id && iterator.id != '') {
          prepareData.updated = timestamp;
          await this.deliveryslotRepository.updateById(iterator.id, prepareData);
        } else {
          prepareData.status = 1; // 1 = active
          prepareData.created = timestamp;
          await this.deliveryslotRepository.create(prepareData);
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

  @get('/deliveryslots')
  @response(200, CommonResponse)
  async find(
  ): Promise<object> {
    let where: any = { status: { eq: 1 } };
    const findRecords = await this.deliveryslotRepository.find({
      where: where
    });
    let response = {
      data: findRecords
    }
    return Promise.resolve(response);
  }

  @get('/deliveryslots/mealtypewise')
  @response(200, CommonResponse)
  async findMealtypeWise(
  ): Promise<object> {
    let include = [
      {
        relation: 'deliveryslots'
      },
    ];
    let where: any = { status: { eq: 1 } };
    const findRecords:Array<any> = await this.mealtypeRepository.find({
      include: include,
    //  where: where
    });
    let response = {
      data: findRecords.filter((item) => !item.chefId)
    }
    return Promise.resolve(response);
  }



  @get('/deliveryslots/chef')
  @response(200, CommonResponse)
  async findMealChefwise(
    @param.query.object('filter') filter?: any,
  ): Promise<object> {
 
    let where: any = { chefId:filter.chefId, date:filter.date ? filter.date : undefined };
    const findRecords:Array<any> = await this.chefdeliveryRepository.find({
      where: where,
      include:[
        {
          relation:"deliverySlot"
        }
      ]
    });
    let response = {
      data: findRecords
    }
    return Promise.resolve(response);
  }


  @get('/deliveryslots/{id}')
  @response(200, CommonResponse)
  async findById(
    @param.path.string('id') id: string,
  ): Promise<any> {
    return this.deliveryslotRepository.findById(id);
  }

  @patch('/deliveryslots/{id}')
  @response(204, {
    description: 'Deliveryslot PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<void> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['startTime', 'endTime', 'mealtypeId']);
    prepareData.updated = timestamp;
    await this.deliveryslotRepository.updateById(id, prepareData);
  }

  @del('/deliveryslots/{id}')
  @response(204, {
    description: 'Deliveryslot DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.deliveryslotRepository.deleteById(id);
  }
  @del('/chefdeliveryslots/{id}')
  @response(204, {
    description: 'Deliveryslot DELETE success',
  })
  async chefdeleteById(@param.path.string('id') id: string): Promise<void> {
    await this.chefdeliveryRepository.deleteById(id);
  }
}
