import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Contracts, ContractsRelations} from '../models';

export class ContractsRepository extends DefaultCrudRepository<
  Contracts,
  typeof Contracts.prototype.id,
  ContractsRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Contracts, dataSource);
  }
}
