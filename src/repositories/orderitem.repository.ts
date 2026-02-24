import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Orderitem, OrderitemRelations} from '../models';

export class OrderitemRepository extends DefaultCrudRepository<
  Orderitem,
  typeof Orderitem.prototype.id,
  OrderitemRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Orderitem, dataSource);
  }
}
