import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: 'paymenthistory'}, strictObjectIDCoercion: true}})
export class PaymentHistory extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property({
    type: 'string',
    required: true,
  })
  companyId: string;

  @property({
    type: 'string',
  })
  clientpartnerId?: string;

  @property({
    type: 'string',
  })
  contractId?: string;

  @property({
    type: 'string',
    required: true,
  })
  paymentType: string; // e.g. "Deposit", "Commission", "Settlement"

  @property({
    type: 'number',
    required: true,
  })
  amount: number;

  @property({
    type: 'string',
  })
  paymentMode?: string; // e.g. "Bank Transfer", "UPI", "Cheque"

  @property({
    type: 'string',
  })
  referenceNo?: string;

  @property({
    type: 'string',
  })
  remarks?: string;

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
    default: 1,
  })
  status?: number; // 1=Active, 0=Deleted, etc.

  [prop: string]: any;

  constructor(data?: Partial<PaymentHistory>) {
    super(data);
  }
}

export interface PaymentHistoryRelations {}
export type PaymentHistoryWithRelations = PaymentHistory & PaymentHistoryRelations;
