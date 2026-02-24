import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Discounteditem, DiscounteditemRelations} from '../models';

export class DiscounteditemRepository extends DefaultCrudRepository<
  Discounteditem,
  typeof Discounteditem.prototype.id,
  DiscounteditemRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Discounteditem, dataSource);
  }
}
