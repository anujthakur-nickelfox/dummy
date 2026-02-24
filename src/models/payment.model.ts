import { Entity, model, property } from '@loopback/repository';

@model({ settings: { strict: false } })
export class Payment extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property()
  orderId: string;

  @property()
  amount: number; // in paisa

  @property()
  merchantTransactionId?: string;

  @property()
  status?: string;

  @property()
  userId?: string;

  @property()
  created?: number;
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Payment>) {
    super(data);
  }
}

export interface PaymentRelations {
  // describe navigational properties here
}

export type PaymentWithRelations = Payment & PaymentRelations;
