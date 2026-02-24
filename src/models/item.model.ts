import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "items"}, strictObjectIDCoercion: true}})
export class Item extends Entity {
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
  name?: string;

  @property({
    type: 'string',
  })
  description?: string;

  @property({
    type: 'string',
  })
  image?: string;

  @property({
    type: 'number',
  })
  veg?: number;

  @property({
    type: 'number',
  })
  price?: number;

  @property({
    type: 'number',
  })
  discount?: number;

  @property({
    type: 'number',
  })
  discountType?: number;

  @property({
    type: 'number',
  })
  netPrice?: number;

  @property({
    type: 'string',
  })
  cuisineId?: string;

  @property({
    type: 'string',
  })
  vendorId?: string;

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

  constructor(data?: Partial<Item>) {
    super(data);
  }
}

export interface ItemRelations {
  // describe navigational properties here
}

export type ItemWithRelations = Item & ItemRelations;
