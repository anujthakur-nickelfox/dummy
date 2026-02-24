import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { AdminRole, AdminrolesRelations} from '../models';

export class AdminrolesRepository extends DefaultCrudRepository<
  AdminRole,
  typeof AdminRole.prototype.id,
  AdminrolesRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(AdminRole, dataSource);
  }
}
