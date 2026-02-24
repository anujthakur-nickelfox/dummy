import {Entity, model, property} from '@loopback/repository';
import { getUnixTimestamp } from '../utils';

@model({settings: {mongodb: {collection: 'adminroles'}}})
export class AdminRole extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', required: true})
  name: string;

  @property({type: 'string'})
  description?: string;

  @property({type: 'array', itemType: 'object'})
  permissions: Array<{
    featureName: string;
    featurePath: string;
    canCreate?: boolean;
    canRead?: boolean;
    canUpdate?: boolean;
    canDelete?: boolean;
  }>;

  @property({type: 'number', default: 1})
  status?: number;

  @property({type: 'number', default: () => getUnixTimestamp()})
  created?: number;

  @property({type: 'number', default: () => getUnixTimestamp()})
  updated?: number;

  constructor(data?: Partial<AdminRole>) {
    super(data);
  }
}

export interface AdminRoleRelations {}
export type AdminRoleWithRelations = AdminRole & AdminRoleRelations;

export interface AdminrolesRelations {
  // describe navigational properties here
}

export type AdminrolesWithRelations = AdminRole & AdminrolesRelations;
