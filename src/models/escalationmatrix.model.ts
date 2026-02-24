import {Entity, model, property} from '@loopback/repository';
import { getUnixTimestamp } from '../utils';

@model({ settings: { strict: false, mongodb: { collection: "escalationmatrix" }, strictObjectIDCoercion: true } })
export class Escalationmatrix extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property({
    type: 'string',
    required: true
  })
  level: 'L1' | 'L2' | 'FOUNDER';

  @property({
    type: 'array',
    itemType: 'string',
    required: true
  })
  adminUserIds: string[]; // multiple AdminUsers per level

  @property({type: 'number', default: () => getUnixTimestamp()})
  created?: number;

  @property({type: 'number', default: () => getUnixTimestamp()})
  updated?: number;
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Escalationmatrix>) {
    super(data);
  }
}

export interface EscalationmatrixRelations {
  // describe navigational properties here
}

export type EscalationmatrixWithRelations = Escalationmatrix & EscalationmatrixRelations;
