import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Otpverification, OtpverificationRelations} from '../models';

export class OtpverificationRepository extends DefaultCrudRepository<
  Otpverification,
  typeof Otpverification.prototype.id,
  OtpverificationRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Otpverification, dataSource);
  }
}
