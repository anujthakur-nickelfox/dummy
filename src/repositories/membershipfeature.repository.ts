import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Membershipfeature, MembershipfeatureRelations} from '../models';

export class MembershipfeatureRepository extends DefaultCrudRepository<
  Membershipfeature,
  typeof Membershipfeature.prototype.id,
  MembershipfeatureRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Membershipfeature, dataSource);
  }
}
