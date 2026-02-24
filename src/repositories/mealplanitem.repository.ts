import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Mealplanitem, MealplanitemRelations} from '../models';

export class MealplanitemRepository extends DefaultCrudRepository<
  Mealplanitem,
  typeof Mealplanitem.prototype.id,
  MealplanitemRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Mealplanitem, dataSource);
  }
}
