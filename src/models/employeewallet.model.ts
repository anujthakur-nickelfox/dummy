import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: 'employee-wallets'}}})
export class EmployeeWallet extends Entity {
  @property({type: 'string', id: true, generated: true,     mongodb: {dataType: 'ObjectId'}})
  id?: string;

  @property({type: 'string', required: true})
  companyId: string;

  @property({type: 'string', required: true})
  employeeId: string;

  @property({type: 'number', default: 0})
  balance?: number;

  @property({type: 'number', default: () => Date.now()})
  created?: number;

  @property({type: 'number', default: () => Date.now()})
  updated?: number;

  constructor(data?: Partial<EmployeeWallet>) {
    super(data);
  }
}


export interface EmployeewalletRelations {
  // describe navigational properties here
}

export type EmployeewalletWithRelations = EmployeeWallet & EmployeewalletRelations;
