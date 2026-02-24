import { Entity, model, property } from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "tickets" }, strictObjectIDCoercion: true } })
export class Ticket extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property({ type: 'number', required: true })
  createdAt: number;

  @property({ type: 'string', default: 'open' })
  status: 'open' | 'pending' | 'closed' | 'escalated';

  @property({ type: 'string' })
  escalationLevel?: 'L1' | 'L2' | 'FOUNDER';

  @property({ type: 'string' })
  userType: 'Customer' | 'Chef' | 'Channel Partner' | 'Client' | 'Rider' | 'Other';

  @property({ type: 'string' })
  source: 'WhatsApp' | 'Email' | 'Instagram' | 'Facebook' | 'Bot' | 'Tawk';

  @property({ type: 'array', itemType: 'string' })
  tags?: string[];

  @property({ type: 'string' })
  priority: 'high' | 'medium' | 'low';

  @property({ type: 'string' })
  whatsappNumber?: string;

  @property({ type: 'string' })
  callingNumber?: string;

  @property({ type: 'string' })
  userName?: string;

  @property({ type: 'string', required: true })
  issueSummary: string;

  @property({ type: 'array', itemType: 'string' })
  attachments?: string[]; // S3 keys

  @property({ type: 'string' })
  botResolution?: string;

  @property({ type: 'string' })
  assignedAgentId?: string;

  @property({ type: 'string' })
  language?: string;

  @property({ type: 'number' })
  closedAt?: number;


  @property({
    type: 'array',
    itemType: 'string'
  })
  escalatedTo?: string[]; // adminUserIds
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Ticket>) {
    super(data);
  }
}

export interface TicketRelations {
  // describe navigational properties here
}

export type TicketWithRelations = Ticket & TicketRelations;
