import {Entity, model, property, belongsTo} from '@loopback/repository';
import {City} from './city.model';

@model({settings: {strict: false, mongodb: {collection: "areas"}, strictObjectIDCoercion: true}})
export class Area extends Entity {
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
  pincode?: number;

  @property({
    type: 'number',
  })
  status?: number;

  @property({
    type: 'number',
  })
  created?: number;

  @property({
    type: 'number',
  })
  updated?: number;

  @belongsTo(() => City)
  cityId: string;
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Area>) {
    super(data);
  }
}

export interface AreaRelations {
  // describe navigational properties here
}

export type AreaWithRelations = Area & AreaRelations;
