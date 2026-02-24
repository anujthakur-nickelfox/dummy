import {Entity, model, property} from '@loopback/repository';

@model({settings: {strict: false, mongodb: {collection: "contactus"}, strictObjectIDCoercion: true}})
export class Contactus extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Contactus>) {
    super(data);
  }
}

export interface ContactusRelations {
  // describe navigational properties here
}

export type ContactusWithRelations = Contactus & ContactusRelations;
