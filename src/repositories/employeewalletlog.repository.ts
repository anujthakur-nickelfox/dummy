import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { EmployeeWalletLog, EmployeewalletlogRelations} from '../models';

export class EmployeewalletlogRepository extends DefaultCrudRepository<
  EmployeeWalletLog,
  typeof EmployeeWalletLog.prototype.id,
  EmployeewalletlogRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(EmployeeWalletLog, dataSource);
  }
}
