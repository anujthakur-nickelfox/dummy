import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "offeritems"}, strictObjectIDCoercion: true}})
export class Offeritem extends Entity {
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

  constructor(data?: Partial<Offeritem>) {
    super(data);
  }
}

export interface OfferitemRelations {
  // describe navigational properties here
}

export type OfferitemWithRelations = Offeritem & OfferitemRelations;
