import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "membershipfeatures"}, strictObjectIDCoercion: true}})
export class Membershipfeature extends Entity {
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
    type: 'string',
  })
  mediaName?: string;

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

  constructor(data?: Partial<Membershipfeature>) {
    super(data);
  }
}

export interface MembershipfeatureRelations {
  // describe navigational properties here
}

export type MembershipfeatureWithRelations = Membershipfeature & MembershipfeatureRelations;
