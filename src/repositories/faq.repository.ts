import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Faq, FaqRelations} from '../models';

export class FaqRepository extends DefaultCrudRepository<
  Faq,
  typeof Faq.prototype.id,
  FaqRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Faq, dataSource);
  }
}
