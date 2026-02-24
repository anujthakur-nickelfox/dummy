import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Meetingsummary, MeetingsummaryRelations} from '../models';

export class MeetingsummaryRepository extends DefaultCrudRepository<
  Meetingsummary,
  typeof Meetingsummary.prototype.id,
  MeetingsummaryRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Meetingsummary, dataSource);
  }
}
