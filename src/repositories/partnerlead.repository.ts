import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Partnerlead, PartnerleadRelations} from '../models';

export class PartnerleadRepository extends DefaultCrudRepository<
  Partnerlead,
  typeof Partnerlead.prototype.id,
  PartnerleadRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Partnerlead, dataSource);
  }
}
