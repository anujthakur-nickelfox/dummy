import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Cuisine, CuisineRelations} from '../models';

export class CuisineRepository extends DefaultCrudRepository<
  Cuisine,
  typeof Cuisine.prototype.id,
  CuisineRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Cuisine, dataSource);
  }
}
