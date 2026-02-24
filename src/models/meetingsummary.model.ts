import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "meetingsummaries"}, strictObjectIDCoercion: true}})
export class Meetingsummary extends Entity {
 @property({type: 'string', id: true, generated: true})
  id?: string;

  // 🔗 Universal linkage
  @property({type: 'string', required: true})
  entityType: 'chef' | 'client' | 'partner' | 'lead';

  @property({type: 'string', required: true})
  entityId: string;

  // 📅 Meeting details
  @property({type: 'number', required: true})
  meetingDate: number; // unix timestamp

  @property({type: 'string'})
  timeSlot?: string; // e.g. "10:30 AM – 11:00 AM"

  @property({type: 'string'})
  title?: string;

  @property({type: 'string'})
  summary: string;

  // 🤖 Source
  @property({type: 'string', default: 'manual'})
  createdBy: 'admin' | 'bot' | 'system';

  @property({type: 'number'})
  createdAt?: number;

  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Meetingsummary>) {
    super(data);
  }
}

export interface MeetingsummaryRelations {
  // describe navigational properties here
}

export type MeetingsummaryWithRelations = Meetingsummary & MeetingsummaryRelations;
