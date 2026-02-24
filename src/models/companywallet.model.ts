
import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: 'companywallets'}}})
export class CompanyWallet extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', required: true})
  companyId: string;

  @property({type: 'number', default: 0})
  balance?: number;

  @property({type: 'number', default: 0})
  monthlyLimit?: number;

  @property({type: 'number', default: () => Date.now()})
  created?: number;

  @property({type: 'number', default: () => Date.now()})
  updated?: number;

  constructor(data?: Partial<CompanyWallet>) {
    super(data);
  }
}

export interface CompanyWalletRelations {
  // describe navigational properties here
}

export type CompanyWalletWithRelations = CompanyWallet & CompanyWalletRelations;

