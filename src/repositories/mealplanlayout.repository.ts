import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Mealplanlayout, MealplanlayoutRelations} from '../models';

export class MealplanlayoutRepository extends DefaultCrudRepository<
  Mealplanlayout,
  typeof Mealplanlayout.prototype.id,
  MealplanlayoutRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Mealplanlayout, dataSource);
  }
}
