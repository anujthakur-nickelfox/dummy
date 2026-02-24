import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Membershipplan, MembershipplanRelations} from '../models';

export class MembershipplanRepository extends DefaultCrudRepository<
  Membershipplan,
  typeof Membershipplan.prototype.id,
  MembershipplanRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Membershipplan, dataSource);
  }
}
