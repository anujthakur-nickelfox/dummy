import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Usermealplanitem, UsermealplanitemRelations} from '../models';

export class UsermealplanitemRepository extends DefaultCrudRepository<
  Usermealplanitem,
  typeof Usermealplanitem.prototype.id,
  UsermealplanitemRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Usermealplanitem, dataSource);
  }
}
