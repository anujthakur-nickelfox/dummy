import {Entity, model, property, belongsTo} from '@loopback/repository';
import { AdminPaymentMethod } from './adminpaymentmethod.model';

@model({settings: {mongodb: {collection: 'adminPaymentDetails'}}})
export class AdminPaymentDetail extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string'}) label?: string;
  @property({type: 'string'}) accountNumber?: string;
  @property({type: 'string'}) ifsc?: string;
  @property({type: 'string'}) upi?: string;
  @property({type: 'string'}) notes?: string;
  @property({type: 'number'}) status?: number;
  @property({type: 'number'}) created?: number;
  @property({type: 'number'}) updated?: number;

  @belongsTo(() => AdminPaymentMethod)
  adminPaymentMethodId: string;

  constructor(data?: Partial<AdminPaymentDetail>) {
    super(data);
  }
}

export interface AdminPaymentDetailRelations {}
export type AdminPaymentDetailWithRelations = AdminPaymentDetail & AdminPaymentDetailRelations;
