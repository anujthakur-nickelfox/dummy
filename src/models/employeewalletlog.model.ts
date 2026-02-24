import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: 'employee_wallet_logs'}}})
export class EmployeeWalletLog extends Entity {
  @property({type: 'string', id: true, generated: true,     mongodb: {dataType: 'ObjectId'}})
  id?: string;

  @property({type: 'string', required: true})
  employeeName: string;

  @property({type: 'string', required: true})
  employeeId: string;

  @property({type: 'string', required: true})
  companyId: string;

  @property({type: 'number', required: true})
  amount: number;

  @property({type: 'string'})
  remarks?: string;

  @property({type: 'string'})
  mode?: string; // bulk or individual

  @property({type: 'string'})
  performedBy?: string;

  @property({type: 'number', default: () => Date.now()})
  created?: number;

  constructor(data?: Partial<EmployeeWalletLog>) {
    super(data);
  }
}


export interface EmployeewalletlogRelations {
  // describe navigational properties here
}

export type EmployeewalletlogWithRelations = EmployeeWalletLog & EmployeewalletlogRelations;
