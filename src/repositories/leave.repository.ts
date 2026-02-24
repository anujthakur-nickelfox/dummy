import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Leave, LeaveRelations} from '../models';

export class LeaveRepository extends DefaultCrudRepository<
  Leave,
  typeof Leave.prototype.id,
  LeaveRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Leave, dataSource);
  }
}
