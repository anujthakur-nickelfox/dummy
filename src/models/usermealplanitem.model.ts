import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "usermealplanitems"}, strictObjectIDCoercion: true}})
export class Usermealplanitem extends Entity {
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
    type: 'string',
  })
  userId?: string;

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

  constructor(data?: Partial<Usermealplanitem>) {
    super(data);
  }
}

export interface UsermealplanitemRelations {
  // describe navigational properties here
}

export type UsermealplanitemWithRelations = Usermealplanitem & UsermealplanitemRelations;
