import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Escalationmatrix, EscalationmatrixRelations} from '../models';

export class EscalationmatrixRepository extends DefaultCrudRepository<
  Escalationmatrix,
  typeof Escalationmatrix.prototype.id,
  EscalationmatrixRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Escalationmatrix, dataSource);
  }
}
