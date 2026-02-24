import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { ChefLead, ChefleadRelations} from '../models';

export class ChefleadRepository extends DefaultCrudRepository<
  ChefLead,
  typeof ChefLead.prototype.id,
  ChefleadRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(ChefLead, dataSource);
  }
}
