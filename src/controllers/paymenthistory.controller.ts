import {repository} from '@loopback/repository';
import {post, get, param, requestBody, response, HttpErrors} from '@loopback/rest';
import {PaymentHistory} from '../models';
import { PaymenthistoryRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';

export class PaymentHistoryController {
  constructor(
    @repository(PaymenthistoryRepository)
    public paymentHistoryRepository: PaymenthistoryRepository,
  ) {}

  @post('/payments')
  @response(200, {
    description: 'Create payment history record',
    content: {'application/json': {schema: {'x-ts-type': PaymentHistory}}},
  })
  async create(
    @requestBody({
      required: true,
      content: {'application/json': {schema: {'x-ts-type': PaymentHistory}}},
    })
    payment: Omit<PaymentHistory, 'id'>,
  ): Promise<PaymentHistory> {
    if (!payment.companyId || !payment.amount)
      throw new HttpErrors.BadRequest('companyId and amount are required');

    payment.created = getUnixTimestamp();
    payment.updated = getUnixTimestamp();
    return this.paymentHistoryRepository.create(payment);
  }

  @get('/payments/{companyId}')
  @response(200, {
    description: 'Get payment history for a company',
    content: {
      'application/json': {
        schema: {type: 'array', items: {'x-ts-type': PaymentHistory}},
      },
    },
  })
  async findByCompany(
    @param.path.string('companyId') companyId: string,
  ): Promise<PaymentHistory[]> {
    return this.paymentHistoryRepository.find({
      where: {companyId},
      order: ['created DESC'],
    });
  }
}
