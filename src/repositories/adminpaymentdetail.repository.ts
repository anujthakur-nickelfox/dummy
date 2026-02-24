import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { AdminPaymentDetail, AdminPaymentDetailRelations } from '../models';

export class AdminpaymentdetailRepository extends DefaultCrudRepository<
  AdminPaymentDetail,
  typeof AdminPaymentDetail.prototype.id,
  AdminPaymentDetailRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(AdminPaymentDetail, dataSource);
  }
}
