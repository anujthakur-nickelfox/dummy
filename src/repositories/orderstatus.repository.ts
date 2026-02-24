import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Orderstatus, OrderstatusRelations} from '../models';

export class OrderstatusRepository extends DefaultCrudRepository<
  Orderstatus,
  typeof Orderstatus.prototype.id,
  OrderstatusRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Orderstatus, dataSource);
  }
}
