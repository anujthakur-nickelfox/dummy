import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Vendorsavailabilty, VendorsavailabiltyRelations} from '../models';

export class VendorsavailabiltyRepository extends DefaultCrudRepository<
  Vendorsavailabilty,
  typeof Vendorsavailabilty.prototype.id,
  VendorsavailabiltyRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Vendorsavailabilty, dataSource);
  }
}
