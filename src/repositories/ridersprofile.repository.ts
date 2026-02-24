import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Ridersprofile, RidersprofileRelations} from '../models';

export class RidersprofileRepository extends DefaultCrudRepository<
  Ridersprofile,
  typeof Ridersprofile.prototype.id,
  RidersprofileRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Ridersprofile, dataSource);
  }
}
