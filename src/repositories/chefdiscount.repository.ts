import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Chefdiscount, ChefdiscountRelations} from '../models';

export class ChefdiscountRepository extends DefaultCrudRepository<
  Chefdiscount,
  typeof Chefdiscount.prototype.id,
  ChefdiscountRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Chefdiscount, dataSource);
  }
}
