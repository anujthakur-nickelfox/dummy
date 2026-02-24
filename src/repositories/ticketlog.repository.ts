import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Ticketlog, TicketlogRelations} from '../models';

export class TicketlogRepository extends DefaultCrudRepository<
  Ticketlog,
  typeof Ticketlog.prototype.id,
  TicketlogRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(Ticketlog, dataSource);
  }
}
