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
import { Membershipfeature } from '../models';
import { MembershipfeatureRepository } from '../repositories';
import { CommonRequestBody } from './specs/request.spec';
import { getBannerDirectory, getMembershipFeatureDirectory, getTempDirectory, getUnixTimestamp, moveNewDir } from '../utils';
import { CommonResponse } from './specs/response.spec';

export class MembershipfeatureController {
  constructor(
    @repository(MembershipfeatureRepository)
    public membershipfeatureRepository: MembershipfeatureRepository,
  ) { }

  @post('/membershipfeatures')
  @response(200, {
    description: 'Membershipfeature model instance',
    content: { 'application/json': { schema: getModelSchemaRef(Membershipfeature) } },
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Membershipfeature, {
            title: 'NewMembershipfeature',
            exclude: ['id'],
          }),
        },
      },
    })
    membershipfeature: Omit<Membershipfeature, 'id'>,
  ): Promise<Membershipfeature> {
    if (membershipfeature.mediaName) {
      let oldPath = process.env.DOC_RELATIVE_PATH + getTempDirectory() + membershipfeature.mediaName;
      let newDir = process.env.DOC_RELATIVE_PATH + getMembershipFeatureDirectory();
      let newPath = newDir + membershipfeature.mediaName;
      moveNewDir(oldPath, newDir, newPath);
    }
    let timestamp = getUnixTimestamp();
    membershipfeature.status = 1;
    membershipfeature.created = timestamp;
    return this.membershipfeatureRepository.create(membershipfeature);
  }

  @get('/membershipfeatures')
  @response(200, CommonResponse)
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<any> {
    let response: any = {
      data: []
    }
    let where: any = {}
    if (filter?.status != undefined) {
      where.status = filter?.status
    }
    const findRecord = await this.membershipfeatureRepository.find({
      where: where
    });
    let data = []
    for (const iterator of findRecord) {
      let feature: any = Object.assign({}, iterator);
      feature.src = process.env.DOC_ABSOLUTE_PATH + getMembershipFeatureDirectory() + iterator.mediaName;
      data.push(feature);
    }
    response.data = data;
    return response;

  }

  @get('/membershipfeatures/{id}')
  @response(200, {
    description: 'Membershipfeature model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Membershipfeature, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Membershipfeature> {
    const data = await this.membershipfeatureRepository.findById(id);
    let feature: any = Object.assign({}, data);
    feature.src = process.env.DOC_ABSOLUTE_PATH + getMembershipFeatureDirectory() + data.mediaName;
    return feature
  }

  @patch('/membershipfeatures/{id}')
  @response(204, {
    description: 'Membershipfeature PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Membershipfeature, { partial: true }),
        },
      },
    })
    membershipfeature: Membershipfeature,
  ): Promise<void> {
    membershipfeature.updated = getUnixTimestamp();
    let oldPath = process.env.DOC_RELATIVE_PATH + getTempDirectory() + membershipfeature.mediaName;
    let newDir = process.env.DOC_RELATIVE_PATH + getMembershipFeatureDirectory();
    let newPath = newDir + membershipfeature.mediaName;
    moveNewDir(oldPath, newDir, newPath);
    await this.membershipfeatureRepository.updateById(id, membershipfeature);

  }

  @del('/membershipfeatures/{id}')
  @response(204, {
    description: 'Membershipfeature DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.membershipfeatureRepository.deleteById(id);
  }

}
