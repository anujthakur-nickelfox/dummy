import { Entity, model, property } from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "ticketlogs" }, strictObjectIDCoercion: true } })
export class Ticketlog extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property({ required: true })
  ticketId: string;

  @property({ required: true })
  action:
    | 'created'
    | 'status_changed'
    | 'assigned'
    | 'resolution_added'
    | 'knowledge_base_added'
    | 'escalated';

  @property()
  from?: string;

  @property()
  to?: string;

  @property()
  note?: string;

  @property({ required: true })
  performedBy: string; // userId / bot / system

  @property({ required: true })
  createdAt: number;
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Ticketlog>) {
    super(data);
  }
}

export interface TicketlogRelations {
  // describe navigational properties here
}

export type TicketlogWithRelations = Ticketlog & TicketlogRelations;
