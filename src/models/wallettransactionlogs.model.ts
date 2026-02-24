import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: 'wallettransactionlogs'}}})
export class WalletTransactionLog extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', required: true})
  companyId: string;

  @property({type: 'string', required: true})
  transactionType: 'CREDIT' | 'DEBIT';

  @property({type: 'number', required: true})
  amount: number;

  @property({type: 'string'})
  referenceId?: string;

  @property({type: 'string'})
  remarks?: string;

  @property({type: 'string'})
  performedBy?: string;

  @property({type: 'number', default: 1})
  status?: number; // 1 = Success, 0 = Failed, 2 = Pending

  @property({type: 'string'})
  paymentMode?: string; //'Bank Transfer' | 'UPI' | 'Cheque' | 'Cash';

  @property({
    type: 'object',
    default: {},
  })
  bankDetails?: {
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    transactionDate?: string;
  };

  @property({type: 'number', default: () => Date.now()})
  created?: number;

  constructor(data?: Partial<WalletTransactionLog>) {
    super(data);
  }
}

export interface WalletTransactionLogRelations {
  // describe navigational properties here
}

export type WalletTransactionLogWithRelations = WalletTransactionLog & WalletTransactionLogRelations;
