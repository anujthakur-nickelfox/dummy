import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Chefcutofftime, ChefcutofftimeRelations} from '../models';

export class ChefcutofftimeRepository extends DefaultCrudRepository<
  Chefcutofftime,
  typeof Chefcutofftime.prototype.id,
  ChefcutofftimeRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Chefcutofftime, dataSource);
  }
}
