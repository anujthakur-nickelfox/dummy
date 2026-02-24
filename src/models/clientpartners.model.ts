import {Entity, model, property} from '@loopback/repository';

@model({settings: {strict: false, mongodb: {collection: "clientpartners"}, strictObjectIDCoercion: true}})
export class Clientpartners extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @property({
    type: 'string',
    required: true,
  })
  name: string;

  @property({
    type: 'string',
  })
  email?: string;

  @property({
    type: 'string',
    required: true,
  })
  phone: string;

  @property({
    type: 'array',
    itemType: 'any',
  })
  companies: any[]; //companyid and commission

  @property({
    type: 'number',
  })
  created?: number;

  @property({
    type: 'number',
  })
  updated?: number;

  @property({
    type: 'number',
  })
  status?: number;

  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Clientpartners>) {
    super(data);
  }
}

export interface ClientpartnersRelations {
  // describe navigational properties here
}

export type ClientpartnersWithRelations = Clientpartners & ClientpartnersRelations;
