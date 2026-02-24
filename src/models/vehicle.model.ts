import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "vehicles"}, strictObjectIDCoercion: true}})
export class Vehicle extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @property({
    type: 'string',
  })
  model?: string;

  @property({
    type: 'string',
  })
  vehicleNo?: string;

  @property({
    type: 'string',
  })
  rc?: string;

  @property({
    type: 'string',
  })
  thirdPartyInsurance?: string;

  @property({
    type: 'number',
  })
  status: number;

  @property({
    type: 'number',
  })
  created: number;

  @property({
    type: 'number',
  })
  updated?: number;

  constructor(data?: Partial<Vehicle>) {
    super(data);
  }
}

export interface VehicleRelations {
  // describe navigational properties here
}

export type VehicleWithRelations = Vehicle & VehicleRelations;
