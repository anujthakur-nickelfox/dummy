import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Salary, SalaryRelations} from '../models';

export class SalaryRepository extends DefaultCrudRepository<
  Salary,
  typeof Salary.prototype.id,
  SalaryRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Salary, dataSource);
  }
}
