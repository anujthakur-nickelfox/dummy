import {Entity, model, property, belongsTo} from '@loopback/repository';
import {User} from './user.model';

@model({settings: {strict: false, mongodb: {collection: "areaallotments"}, strictObjectIDCoercion: true}})
export class Areaallotment extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @belongsTo(() => User)
  userId: string;
  [prop: string]: any;

  constructor(data?: Partial<Areaallotment>) {
    super(data);
  }
}

export interface AreaallotmentRelations {
  // describe navigational properties here
}

export type AreaallotmentWithRelations = Areaallotment & AreaallotmentRelations;
