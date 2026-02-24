import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Orderpoint, OrderpointRelations} from '../models';

export class OrderpointRepository extends DefaultCrudRepository<
  Orderpoint,
  typeof Orderpoint.prototype.id,
  OrderpointRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Orderpoint, dataSource);
  }
}
