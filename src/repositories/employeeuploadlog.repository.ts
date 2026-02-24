import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { EmployeeUploadLog, EmployeeuploadlogRelations} from '../models';

export class EmployeeuploadlogRepository extends DefaultCrudRepository<
  EmployeeUploadLog,
  typeof EmployeeUploadLog.prototype.id,
  EmployeeuploadlogRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(EmployeeUploadLog, dataSource);
  }
}
