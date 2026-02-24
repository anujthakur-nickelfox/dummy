import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { CompanyLead, CompanyleadRelations } from '../models';

export class CompanyleadRepository extends DefaultCrudRepository<
  CompanyLead,
  typeof CompanyLead.prototype.id,
  CompanyleadRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(CompanyLead, dataSource);
  }
}
