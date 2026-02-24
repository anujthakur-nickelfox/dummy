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
import {Cutofftime} from '../models';
import {
  CutofftimeRepository,
  ChefcutofftimeRepository,
  MealtypeRepository,
} from '../repositories';
import {tCutoftimeFilter} from '../types';
import {CommonRequestBody} from './specs/request.spec';
import {CommonResponse} from './specs/response.spec';
import {getUnixTimestamp} from '../utils';
import _ from 'lodash';

export class CutofftimeController {
  constructor(
    @repository(CutofftimeRepository)
    public cutofftimeRepository: CutofftimeRepository,
    @repository(MealtypeRepository)
    public mealtypeRepository: MealtypeRepository,
    @repository(ChefcutofftimeRepository)
    public chefcutoffRepository: ChefcutofftimeRepository,
  ) {}

  /** ────────────────────────────────
   *  Create cutoff time (global or chef-specific)
   *  ──────────────────────────────── */
  @post('/cutofftimes')
  @response(200, {
    description: 'Cutofftime model instance',
    content: {'application/json': {schema: getModelSchemaRef(Cutofftime)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Cutofftime, {
            title: 'NewCutofftime',
            exclude: ['id'],
          }),
        },
      },
    })
    cutofftime: Omit<Cutofftime, 'id'>,
  ): Promise<Cutofftime> {
    cutofftime.created = getUnixTimestamp();
    cutofftime.status = 1;

    // if chefId exists → create in chefcutoff collection
    if ((cutofftime as any).chefId) {
      await this.chefcutoffRepository.create(cutofftime as any);
      return cutofftime as Cutofftime;
    }

    return this.cutofftimeRepository.create(cutofftime);
  }

  /** ────────────────────────────────
   *  Get all cutoff times (global)
   *  ──────────────────────────────── */
  @get('/cutofftimes')
  @response(200, {
    description: 'Array of Cutofftime model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Cutofftime, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: tCutoftimeFilter,
  ): Promise<Cutofftime[]> {
    const where: any = {status: {inq: [0, 1]}};
    if (filter?.status) where.status = filter.status;

    const include = [{relation: 'mealtype'}];
    return this.cutofftimeRepository.find({include, where});
  }

  /** ────────────────────────────────
   *  Get cutoff by ID
   *  ──────────────────────────────── */
  @get('/cutofftimes/{id}')
  @response(200, {
    description: 'Cutofftime model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Cutofftime, {includeRelations: true}),
      },
    },
  })
  async findById(@param.path.string('id') id: string): Promise<Cutofftime> {
    return this.cutofftimeRepository.findById(id);
  }

  /** ────────────────────────────────
   *  Update cutoff time
   *  ──────────────────────────────── */
  @patch('/cutofftimes/{id}')
  @response(204, {description: 'Cutofftime PATCH success'})
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Cutofftime, {partial: true}),
        },
      },
    })
    cutofftime: Cutofftime,
  ): Promise<void> {
    cutofftime.updated = getUnixTimestamp();
    await this.cutofftimeRepository.updateById(id, cutofftime);
  }

  /** ────────────────────────────────
   *  Delete cutoff
   *  ──────────────────────────────── */
  @del('/cutofftimes/{id}')
  @response(204, {description: 'Cutofftime DELETE success'})
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.cutofftimeRepository.deleteById(id);
  }

  /** ────────────────────────────────
   *  Change cutoff status
   *  ──────────────────────────────── */
  @patch('/cutofftimes/{id}/change-status')
  @response(204, {description: 'PATCH success'})
  async changeStatusById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody) requestBody: any,
  ): Promise<any> {
    const timestamp = getUnixTimestamp();
    const prepareData:any = _.pick(requestBody, ['status']);
    prepareData.updated = timestamp;
    await this.cutofftimeRepository.updateById(id, prepareData);
  }

  /** ────────────────────────────────
   *  Get chef-specific cutoff times
   *  ──────────────────────────────── */
  @get('/cutofftimes/chef')
  @response(200, CommonResponse)
  async findChefwise(@param.query.object('filter') filter?: any): Promise<object> {
    const where: any = {chefId: filter.chefId};
    const data = await this.chefcutoffRepository.find({where});
    return {data};
  }

  /** ────────────────────────────────
   *  Delete chef-specific cutoff time
   *  ──────────────────────────────── */
  @del('/chefcutofftimes/{id}')
  @response(204, {description: 'Chefcutofftime DELETE success'})
  async deleteChefById(@param.path.string('id') id: string): Promise<void> {
    await this.chefcutoffRepository.deleteById(id);
  }
}
