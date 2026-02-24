import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Userpaymentmethod, UserpaymentmethodRelations} from '../models';

export class UserpaymentmethodRepository extends DefaultCrudRepository<
  Userpaymentmethod,
  typeof Userpaymentmethod.prototype.id,
  UserpaymentmethodRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Userpaymentmethod, dataSource);
  }
}
