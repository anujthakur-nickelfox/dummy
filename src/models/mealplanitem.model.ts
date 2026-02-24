import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "mealplanitems"}, strictObjectIDCoercion: true}})
export class Mealplanitem extends Entity {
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
  mealplanId?: string;

  @property({
    type: 'string',
  })
  itemId?: string;

  @property({
    type: 'number',
  })
  quantity?: number;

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

  constructor(data?: Partial<Mealplanitem>) {
    super(data);
  }
}

export interface MealplanitemRelations {
  // describe navigational properties here
}

export type MealplanitemWithRelations = Mealplanitem & MealplanitemRelations;
