import {Entity, belongsTo, model, property} from '@loopback/repository';
import { User } from './user.model';

@model({settings: {strict: false, mongodb: {collection: "mealplanlayouts"}, strictObjectIDCoercion: true}})
export class Mealplanlayout extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @belongsTo(() => User)
  chefId:string

  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Mealplanlayout>) {
    super(data);
  }
}

export interface MealplanlayoutRelations {
  // describe navigational properties here
}

export type MealplanlayoutWithRelations = Mealplanlayout & MealplanlayoutRelations;
