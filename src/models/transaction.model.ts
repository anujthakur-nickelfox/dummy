import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "transactions"}, strictObjectIDCoercion: true}})
export class Transaction extends Entity {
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
  txnId?: string;

  @property({
    type: 'string',
  })
  type?: string;

  @property({
    type: 'number',
  })
  paymentMode: number;

  @property({
    type: 'number',
  })
  amount: number;

  @property({
    type: 'number',
  })
  failureMessage: number;

  @property({
    type: 'number',
  })
  relatedType: number;

  @property({
    type: 'number',
  })
  relatedId: number;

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


  constructor(data?: Partial<Transaction>) {
    super(data);
  }
}

export interface TransactionRelations {
  // describe navigational properties here
}

export type TransactionWithRelations = Transaction & TransactionRelations;
