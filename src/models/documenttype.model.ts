import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "documenttypes"}, strictObjectIDCoercion: true}})
export class Documenttype extends Entity {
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

  constructor(data?: Partial<Documenttype>) {
    super(data);
  }
}

export interface DocumenttypeRelations {
  // describe navigational properties here
}

export type DocumenttypeWithRelations = Documenttype & DocumenttypeRelations;
