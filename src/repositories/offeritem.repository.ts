import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Offeritem, OfferitemRelations} from '../models';

export class OfferitemRepository extends DefaultCrudRepository<
  Offeritem,
  typeof Offeritem.prototype.id,
  OfferitemRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Offeritem, dataSource);
  }
}
