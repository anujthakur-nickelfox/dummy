import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "vendorsavailabilty"}, strictObjectIDCoercion: true}})
export class Vendorsavailabilty extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @property({
    type: 'string',
  })
  date?: string;

  @property({
    type: 'number',
  })
  status: number;

  @property({
    type: 'number',
  })
  created: number;

  @property({
    type: 'number',
  })
  updated?: number;

  constructor(data?: Partial<Vendorsavailabilty>) {
    super(data);
  }
}

export interface VendorsavailabiltyRelations {
  // describe navigational properties here
}

export type VendorsavailabiltyWithRelations = Vendorsavailabilty & VendorsavailabiltyRelations;
