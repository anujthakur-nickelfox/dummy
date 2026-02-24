import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Mealplansubscription, MealplansubscriptionRelations} from '../models';

export class MealplansubscriptionRepository extends DefaultCrudRepository<
  Mealplansubscription,
  typeof Mealplansubscription.prototype.id,
  MealplansubscriptionRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Mealplansubscription, dataSource);
  }
}
