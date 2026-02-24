import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Uploadedmedia, UploadedmediaRelations} from '../models';

export class UploadedmediaRepository extends DefaultCrudRepository<
  Uploadedmedia,
  typeof Uploadedmedia.prototype.id,
  UploadedmediaRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Uploadedmedia, dataSource);
  }
}
