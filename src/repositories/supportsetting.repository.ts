import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Supportsetting, SupportsettingRelations} from '../models';

export class SupportsettingRepository extends DefaultCrudRepository<
  Supportsetting,
  typeof Supportsetting.prototype.id,
  SupportsettingRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Supportsetting, dataSource);
  }
}
