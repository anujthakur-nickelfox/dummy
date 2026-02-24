import { Entity, model, property } from '@loopback/repository';
import * as bcrypt from 'bcryptjs';
import { getUnixTimestamp } from '../utils';

@model({ settings: { mongodb: { collection: 'adminusers' } } })
export class AdminUser extends Entity {
  @property({ type: 'string', id: true, generated: true, mongodb: {dataType: 'ObjectId'} })
  id?: string;

  @property({ type: 'string', required: true })
  name: string;

  @property({ type: 'string', required: true, index: { unique: true } })
  email: string;

  @property({ type: 'string', required: true })
  password: string; // will be stored hashed

  @property({ type: 'string', required: true })
  roleId: string; // reference to AdminRole

  @property({ type: 'number', default: 1 })
  status?: number; // 1 = Active, 0 = Inactive

  @property({ type: 'number', default: () => getUnixTimestamp()})
  created?: number;

  @property({ type: 'number', default: () => getUnixTimestamp()})
  updated?: number;

  @property({type: 'boolean', default: false})
  deleted?: boolean; // soft delete flag

  constructor(data?: Partial<AdminUser>) {
    super(data);
  }
}


export interface AdminusersRelations {
  // describe navigational properties here
}

export type AdminusersWithRelations = AdminUser & AdminusersRelations;
