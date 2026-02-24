import {authenticate} from '@loopback/authentication';
import {
  repository,
  Filter,
  Where
} from '@loopback/repository';
import {
  post,
  get,
  patch,
  del,
  param,
  requestBody,
  HttpErrors
} from '@loopback/rest';
import {getUnixTimestamp} from '../utils';
import { OrderpointRepository } from '../repositories';
import { Orderpoint } from '../models';

@authenticate('jwt')
export class OrderPointController {
  constructor(
    @repository(OrderpointRepository)
    public orderPointRepo: OrderpointRepository,
  ) {}

  /** ➕ Create a new Order Point */
  @post('/order-points')
  async create(@requestBody() data: Orderpoint) {
    if (!data.companyId) throw new HttpErrors.BadRequest('companyId is required');
    if (!data.latitude || !data.longitude)
      throw new HttpErrors.BadRequest('Latitude and longitude are required');

    data.created = getUnixTimestamp();
    data.updated = getUnixTimestamp();
    return this.orderPointRepo.create(data);
  }

  /** 📋 Get all active order points */
  @get('/order-points')
  async find(@param.query.object('filter') filter?: Filter<Orderpoint>) {
    return this.orderPointRepo.find({
      where: {status: 1},
      order: ['created DESC'],
      ...filter,
    });
  }

  /** 🏢 Get order points by company */
  @get('/order-points/company/{companyId}')
  async findByCompany(@param.path.string('companyId') companyId: string) {
    return this.orderPointRepo.find({
      where: {companyId, status: 1},
      order: ['created DESC'],
    });
  }

  /** 🔍 Get a single order point */
  @get('/order-points/{id}')
  async findById(@param.path.string('id') id: string) {
    const record = await this.orderPointRepo.findById(id);
    if (!record) throw new HttpErrors.NotFound('Order point not found');
    return record;
  }

  /** ✏️ Update order point */
  @patch('/order-points/{id}')
  async updateById(
    @param.path.string('id') id: string,
    @requestBody() data: Partial<Orderpoint>,
  ) {
    data.updated = getUnixTimestamp();
    return this.orderPointRepo.updateById(id, data);
  }

  /** ❌ Soft delete (set status=0) */
  @del('/order-points/{id}')
  async softDelete(@param.path.string('id') id: string) {
    const record = await this.orderPointRepo.findById(id);
    if (!record) throw new HttpErrors.NotFound('Order point not found');
    await this.orderPointRepo.updateById(id, {status: 0, updated: getUnixTimestamp()});
    return {success: true};
  }

  /** ⚙️ Optional - Reactivate deleted order point */
  @patch('/order-points/{id}/activate')
  async activate(@param.path.string('id') id: string) {
    await this.orderPointRepo.updateById(id, {status: 1, updated: getUnixTimestamp()});
    return {success: true};
  }
}
