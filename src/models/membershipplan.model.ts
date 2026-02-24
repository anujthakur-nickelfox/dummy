import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "membershipplan"}, strictObjectIDCoercion: true}})
export class Membershipplan extends Entity {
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
  price?: number;

  @property({
    type: 'string',
  })
  duration?: string;

  @property({
    type: 'string',
  })
  details?: string;

  @property({
    type: 'string',
  })
  shade?: string;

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

  constructor(data?: Partial<Membershipplan>) {
    super(data);
  }
}

export interface MembershipplanRelations {
  // describe navigational properties here
}

export type MembershipplanWithRelations = Membershipplan & MembershipplanRelations;
