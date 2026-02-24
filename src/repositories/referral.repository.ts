import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Referral, ReferralRelations} from '../models';

export class ReferralRepository extends DefaultCrudRepository<
  Referral,
  typeof Referral.prototype.id,
  ReferralRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Referral, dataSource);
  }
}
