import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Clientpartners, ClientpartnersRelations} from '../models';

export class ClientpartnersRepository extends DefaultCrudRepository<
  Clientpartners,
  typeof Clientpartners.prototype.id,
  ClientpartnersRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Clientpartners, dataSource);
  }
}
