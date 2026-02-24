import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { PaymentHistory, PaymentHistoryRelations } from '../models';

export class PaymenthistoryRepository extends DefaultCrudRepository<
  PaymentHistory,
  typeof PaymentHistory.prototype.id,
  PaymentHistoryRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(PaymentHistory, dataSource);
  }
}
