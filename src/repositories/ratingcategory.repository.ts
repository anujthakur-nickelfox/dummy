import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Ratingcategory, RatingcategoryRelations} from '../models';

export class RatingcategoryRepository extends DefaultCrudRepository<
  Ratingcategory,
  typeof Ratingcategory.prototype.id,
  RatingcategoryRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Ratingcategory, dataSource);
  }
}
