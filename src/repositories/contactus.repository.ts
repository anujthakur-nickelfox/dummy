import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Contactus, ContactusRelations} from '../models';

export class ContactusRepository extends DefaultCrudRepository<
  Contactus,
  typeof Contactus.prototype.id,
  ContactusRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Contactus, dataSource);
  }
}
