import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Chefschedule, ChefscheduleRelations} from '../models';

export class ChefscheduleRepository extends DefaultCrudRepository<
  Chefschedule,
  typeof Chefschedule.prototype.id,
  ChefscheduleRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Chefschedule, dataSource);
  }
}
