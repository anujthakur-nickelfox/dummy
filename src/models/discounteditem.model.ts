import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "discounteditems"}, strictObjectIDCoercion: true}})
export class Discounteditem extends Entity {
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

  constructor(data?: Partial<Discounteditem>) {
    super(data);
  }
}

export interface DiscounteditemRelations {
  // describe navigational properties here
}

export type DiscounteditemWithRelations = Discounteditem & DiscounteditemRelations;
