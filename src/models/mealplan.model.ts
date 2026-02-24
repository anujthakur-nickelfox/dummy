import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "mealplans"}, strictObjectIDCoercion: true}})
export class Mealplan extends Entity {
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
    type: 'number',
  })
  veg?: number;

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

  constructor(data?: Partial<Mealplan>) {
    super(data);
  }
}

export interface MealplanRelations {
  // describe navigational properties here
}

export type MealplanWithRelations = Mealplan & MealplanRelations;
