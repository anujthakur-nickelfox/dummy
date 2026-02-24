import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "paymentmethods"}, strictObjectIDCoercion: true}})
export class Paymentmethod extends Entity {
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
  name?: string;

  @property({
    type: 'number',
  })
  type?: number;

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

  constructor(data?: Partial<Paymentmethod>) {
    super(data);
  }
}

export interface PaymentmethodRelations {
  // describe navigational properties here
}

export type PaymentmethodWithRelations = Paymentmethod & PaymentmethodRelations;
