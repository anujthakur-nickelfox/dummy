import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "referrals"}, strictObjectIDCoercion: true}})
export class Referral extends Entity {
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
  phone?: string;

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

  constructor(data?: Partial<Referral>) {
    super(data);
  }
}

export interface ReferralRelations {
  // describe navigational properties here
}

export type ReferralWithRelations = Referral & ReferralRelations;
