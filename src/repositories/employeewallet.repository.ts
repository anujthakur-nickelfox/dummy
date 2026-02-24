import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { EmployeeWallet, EmployeewalletRelations} from '../models';

export class EmployeewalletRepository extends DefaultCrudRepository<
  EmployeeWallet,
  typeof EmployeeWallet.prototype.id,
  EmployeewalletRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(EmployeeWallet, dataSource);
  }
}
