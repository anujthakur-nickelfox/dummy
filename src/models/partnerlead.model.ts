import {Entity, model, property} from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "partnerleads" }, strictObjectIDCoercion: true } })
export class Partnerlead extends Entity {
 @property({ type: 'string', id: true, generated: true })
  id?: string;

  @property({ type: 'string' })
  name: string;

  @property({ type: 'string' })
  whatsappNumber: string;

  @property({ type: 'string' })
  callingNumber?: string;

  @property({ type: 'string' })
  source?: string; // Ad / Referral / WhatsApp bot

  @property({ type: 'string' })
  linkedinProfile?: string;

  @property({ type: 'string' })
  currentOrganisation?: string;

  @property({ type: 'string' })
  status:
    | 'Convinced'
    | 'Need Follow Up'
    | 'Not Interested'
    | 'Will Join Later'
    | 'Past Partner';

  @property({ type: 'number' })
  tentativeJoiningDate?: number;

  // upcoming meeting
  @property({ type: 'string' })
  meetingLink?: string;

  @property({ type: 'number' })
  meetingDate?: number;

  @property({ type: 'string' })
  meetingTimeSlot?: string;

  @property({ type: 'number' })
  created?: number;

  @property({ type: 'number' })
  updated?: number;

  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Partnerlead>) {
    super(data);
  }
}

export interface PartnerleadRelations {
  // describe navigational properties here
}

export type PartnerleadWithRelations = Partnerlead & PartnerleadRelations;
