import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "deliveries"}, strictObjectIDCoercion: true}})
export class Delivery extends Entity {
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
  locationName?: string;

  @property({
    type: 'string',
  })
  flatNo?: string;

  @property({
    type: 'string',
  })
  street?: string;

  @property({
    type: 'string',
  })
  fullAddress?: string;

  @property({
    type: 'string',
  })
  instructions?: string;

  @property({
    type: 'string',
  })
  instructionAudio?: string;

  @property({
    type: 'number',
  })
  discount: number;

  @property({
    type: 'number',
  })
  netPrice: number;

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

  [prop: string]: any;

  constructor(data?: Partial<Delivery>) {
    super(data);
  }
}

export interface DeliveryRelations {
  // describe navigational properties here
}

export type DeliveryWithRelations = Delivery & DeliveryRelations;
