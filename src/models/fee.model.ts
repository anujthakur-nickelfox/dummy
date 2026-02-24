import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "fees"}, strictObjectIDCoercion: true}})
export class Fee extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @property({
    type: 'number',
  })
  noOfTokens?: number;

  @property({
    type: 'number',
  })
  deliveryFee?: number;

  @property({
    type: 'number',
  })
  packagingFee?: number;

  @property({
    type: 'number',
  })
  govtTaxes ?: number;

  @property({
    type: 'number',
  })
  type ?: number;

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

  constructor(data?: Partial<Fee>) {
    super(data);
  }
}

export interface FeeRelations {
  // describe navigational properties here
}

export type FeeWithRelations = Fee & FeeRelations;
