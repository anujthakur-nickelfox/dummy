import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Paymentmethod, PaymentmethodRelations} from '../models';

export class PaymentmethodRepository extends DefaultCrudRepository<
  Paymentmethod,
  typeof Paymentmethod.prototype.id,
  PaymentmethodRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Paymentmethod, dataSource);
  }
}
