import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "ratingcategories"}, strictObjectIDCoercion: true}})
export class Ratingcategory extends Entity {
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

  constructor(data?: Partial<Ratingcategory>) {
    super(data);
  }
}

export interface RatingcategoryRelations {
  // describe navigational properties here
}

export type RatingcategoryWithRelations = Ratingcategory & RatingcategoryRelations;
