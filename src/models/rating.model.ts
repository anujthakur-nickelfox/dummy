import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "ratings"}, strictObjectIDCoercion: true}})
export class Rating extends Entity {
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
  rating: number;

  @property({
    type: 'string',
  })
  review?: string;

  @property({
    type: 'number',
  })
  relatedId: number;

  @property({
    type: 'string',
  })
  ratingcategoryIds?: string;

  @property({
    type: 'string',
  })
  medias?: string;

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

  constructor(data?: Partial<Rating>) {
    super(data);
  }
}

export interface RatingRelations {
  // describe navigational properties here
}

export type RatingWithRelations = Rating & RatingRelations;
