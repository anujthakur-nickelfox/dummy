import {Entity, model, property} from '@loopback/repository';
import {getUnixTimestamp} from '../utils';

@model({settings: {mongodb: {collection: 'orderPoints'}}})
export class Orderpoint extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', required: true})
  companyId: string;

  @property({type: 'string', required: true})
  name: string; // e.g. “Main Gate”, “Cafeteria Entrance”

  @property({type: 'string', required: true})
  address: string;

  @property({type: 'string'}) area?: string;
  @property({type: 'string'}) city?: string;
  @property({type: 'string'}) pincode?: string;

  @property({type: 'number', required: true})
  latitude: number;

  @property({type: 'number', required: true})
  longitude: number;

  @property({type: 'number', default: 1})
  status?: number; // 1 = Active, 0 = Inactive

  @property({type: 'number', default: () => getUnixTimestamp()})
  created?: number;

  @property({type: 'number', default: () => getUnixTimestamp()})
  updated?: number;

  constructor(data?: Partial<Orderpoint>) {
    super(data);
  }
}

export interface OrderpointRelations {
  // describe navigational properties here
}

export type OrderpointWithRelations = Orderpoint & OrderpointRelations;
