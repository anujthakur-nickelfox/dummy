import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Fee, FeeRelations} from '../models';

export class FeeRepository extends DefaultCrudRepository<
  Fee,
  typeof Fee.prototype.id,
  FeeRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Fee, dataSource);
  }
}
