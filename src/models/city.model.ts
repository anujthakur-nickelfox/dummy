import {Entity, model, property, hasMany} from '@loopback/repository';
import {Area} from './area.model';

@model({settings: {strict: false, mongodb: {collection: "cities"}, strictObjectIDCoercion: true}})
export class City extends Entity {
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
  status?: number;

  @property({
    type: 'number',
  })
  created?: number;

  @property({
    type: 'number',
  })
  updated?: number;

  @hasMany(() => Area)
  areas: Area[];
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<City>) {
    super(data);
  }
}

export interface CityRelations {
  // describe navigational properties here
}

export type CityWithRelations = City & CityRelations;
