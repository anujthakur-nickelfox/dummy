import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "mealplansubscriptions"}, strictObjectIDCoercion: true}})
export class Mealplansubscription extends Entity {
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
  noofTokens: number;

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

  constructor(data?: Partial<Mealplansubscription>) {
    super(data);
  }
}

export interface MealplansubscriptionRelations {
  // describe navigational properties here
}

export type MealplansubscriptionWithRelations = Mealplansubscription & MealplansubscriptionRelations;
