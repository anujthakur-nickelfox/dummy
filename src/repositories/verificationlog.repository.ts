import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { VerificationLog, VerificationLogWithRelations } from '../models';

export class VerificationlogRepository extends DefaultCrudRepository<
  VerificationLog,
  typeof VerificationLog.prototype.id,
  VerificationLogWithRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(VerificationLog, dataSource);
  }
}
