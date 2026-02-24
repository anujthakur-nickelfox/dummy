import { Entity, model, property, belongsTo} from '@loopback/repository';
import {Mealtype} from './mealtype.model';

@model({settings: {mongodb: {collection: "deliveryslots"}, strictObjectIDCoercion: true}})
export class Deliveryslot extends Entity {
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
  startTime?: string;

  @property({
    type: 'string',
  })
  endTime?: string;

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

  @belongsTo(() => Mealtype)
  mealtypeId: string;

  [prop: string]: any;

  constructor(data?: Partial<Deliveryslot>) {
    super(data);
  }
}

export interface DeliveryslotRelations {
  // describe navigational properties here
}

export type DeliveryslotWithRelations = Deliveryslot & DeliveryslotRelations;
