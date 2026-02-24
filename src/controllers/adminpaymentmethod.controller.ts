import {repository} from '@loopback/repository';
import {post, get, patch, del, param, requestBody, response, getModelSchemaRef} from '@loopback/rest';
import {AdminPaymentMethod, AdminPaymentDetail} from '../models';
import {getUnixTimestamp} from '../utils';
import _ from 'lodash';
import { AdminpaymentdetailRepository, AdminpaymentmethodRepository } from '../repositories';

export class AdminPaymentMethodController {
  constructor(
    @repository(AdminpaymentmethodRepository)
    public adminPMRepo: AdminpaymentmethodRepository,
    @repository(AdminpaymentdetailRepository)
    public adminDetailRepo: AdminpaymentdetailRepository,
  ) {}

  @post('/admin-payment-methods')
  @response(200, {
    description: 'AdminPaymentMethod instance',
    content: {'application/json': {schema: getModelSchemaRef(AdminPaymentMethod)}},
  })
  async create(@requestBody() data: Omit<any,'id'>): Promise<any> {
    const timestamp = getUnixTimestamp();
    data.created = timestamp;
    data.status = 1;
    const {details, ...methodData} = data;
    delete methodData.id;
    const method = await this.adminPMRepo.create(methodData);

    if (details && details.length) {
      for (const d of details) {
        d.adminPaymentMethodId = method.id;
        d.created = timestamp;
        await this.adminDetailRepo.create(d);
      }
    }
    return method;
  }

  @get('/admin-payment-methods')
  async find(): Promise<any[]> {
    return this.adminPMRepo.find({include: [{relation: 'details'}]});
  }

  @patch('/admin-payment-methods/{id}')
  async update(@param.path.string('id') id: string, @requestBody() data: any) {
    data.updated = getUnixTimestamp();
    const {details, ...methodData} = data;

    await this.adminPMRepo.updateById(id, methodData);

    if (details) {
      await this.adminDetailRepo.deleteAll({adminPaymentMethodId: id});
      for (const d of details) {
        d.adminPaymentMethodId = id;
        d.created = getUnixTimestamp();
        await this.adminDetailRepo.create(d);
      }
    }
  }

  @del('/admin-payment-methods/{id}')
  async delete(@param.path.string('id') id: string) {
    await this.adminDetailRepo.deleteAll({adminPaymentMethodId: id});
    await this.adminPMRepo.deleteById(id);
  }
}
