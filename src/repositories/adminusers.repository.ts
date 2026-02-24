import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {AdminUser, AdminusersRelations} from '../models';
import * as bcrypt from 'bcryptjs';

export class AdminusersRepository extends DefaultCrudRepository<
  AdminUser,
  typeof AdminUser.prototype.id,
  AdminusersRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(AdminUser, dataSource);
  }

}
