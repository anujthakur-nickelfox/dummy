import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "userpaymentmethods"}, strictObjectIDCoercion: true}})
export class Userpaymentmethod extends Entity {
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
  accountNo?: string;

  @property({
    type: 'string',
  })
  ifsc?: string;

  @property({
    type: 'string',
  })
  branch?: string;

  @property({
    type: 'string',
  })
  upi?: string;

  @property({
    type: 'string',
  })
  paymentmethodId?: string;

  @property({
    type: 'string',
  })
  userId?: string;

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

  constructor(data?: Partial<Userpaymentmethod>) {
    super(data);
  }
}

export interface UserpaymentmethodRelations {
  // describe navigational properties here
}

export type UserpaymentmethodWithRelations = Userpaymentmethod & UserpaymentmethodRelations;
