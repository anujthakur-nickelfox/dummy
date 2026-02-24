import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Documenttype, DocumenttypeRelations} from '../models';

export class DocumenttypeRepository extends DefaultCrudRepository<
  Documenttype,
  typeof Documenttype.prototype.id,
  DocumenttypeRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Documenttype, dataSource);
  }
}
