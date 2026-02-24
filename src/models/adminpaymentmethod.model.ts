import {Entity, model, property, hasMany} from '@loopback/repository';
import { AdminPaymentDetail } from './adminpaymentdetail.model';

@model({settings: {mongodb: {collection: 'adminPaymentMethods'}}})
export class AdminPaymentMethod extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', required: true})
  name: string;

  @property({type: 'number', default: 1})
  status?: number;

  @property({type: 'number'})
  created?: number;

  @property({type: 'number'})
  updated?: number;

  @hasMany(() => AdminPaymentDetail)
  details: AdminPaymentDetail[];

  constructor(data?: Partial<AdminPaymentMethod>) {
    super(data);
  }
}

export interface AdminPaymentMethodRelations {}
export type AdminPaymentMethodWithRelations = AdminPaymentMethod & AdminPaymentMethodRelations;
