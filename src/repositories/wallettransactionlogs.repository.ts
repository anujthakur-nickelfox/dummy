import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { WalletTransactionLog, WalletTransactionLogRelations } from '../models';

export class WallettransactionlogsRepository extends DefaultCrudRepository<
  WalletTransactionLog,
  typeof WalletTransactionLog.prototype.id,
  WalletTransactionLogRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(WalletTransactionLog, dataSource);
  }
}
