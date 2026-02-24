import {Entity, model, property, belongsTo} from '@loopback/repository';
import {User} from './user.model';

@model({settings: {strict: false, mongodb: {collection: "usersprofile"}, strictObjectIDCoercion: true}})
export class Usersprofile extends Entity {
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
  firstName?: string;

  @property({
    type: 'string',
  })
  lastName?: string;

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

  @belongsTo(() => User)
  userId: string;

  @property({ type: 'number', default: 5 })
  chefRating?: number;
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Usersprofile>) {
    super(data);
  }
}

export interface UsersprofileRelations {
  // describe navigational properties here
}

export type UsersprofileWithRelations = Usersprofile & UsersprofileRelations;
