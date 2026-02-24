import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "orderitems"}, strictObjectIDCoercion: true}})
export class Orderitem extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @property({
    type: 'number',
  })
  itemPrice: number;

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

  constructor(data?: Partial<Orderitem>) {
    super(data);
  }
}

export interface OrderitemRelations {
  // describe navigational properties here
}

export type OrderitemWithRelations = Orderitem & OrderitemRelations;
