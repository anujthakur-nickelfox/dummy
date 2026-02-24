import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Vendorsprofile, VendorsprofileRelations} from '../models';

export class VendorsprofileRepository extends DefaultCrudRepository<
  Vendorsprofile,
  typeof Vendorsprofile.prototype.id,
  VendorsprofileRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Vendorsprofile, dataSource);
  }
}
