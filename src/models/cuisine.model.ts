import {Entity, model, property} from '@loopback/repository';

@model({settings: {strict: false, mongodb: {collection: "cuisines"}, strictObjectIDCoercion: true}})
export class Cuisine extends Entity {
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

  [prop: string]: any;

  constructor(data?: Partial<Cuisine>) {
    super(data);
  }
}

export interface CuisineRelations {
  // describe navigational properties here
}

export type CuisineWithRelations = Cuisine & CuisineRelations;
