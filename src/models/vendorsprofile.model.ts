import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "vendorsprofile"}, strictObjectIDCoercion: true}})
export class Vendorsprofile extends Entity {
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
  fssai?: string;

  @property({
    type: 'string',
  })
  openTime?: string;

  @property({
    type: 'string',
  })
  closeTime?: string;

  @property({
    type: 'string',
  })
  expertise?: string;

  @property({
    type: 'string',
  })
  termsAndCondtions?: string;

  @property({
    type: 'string',
  })
  privacyPolicy?: string;

  @property({
    type: 'string',
  })
  userId?: string;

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

  constructor(data?: Partial<Vendorsprofile>) {
    super(data);
  }
}

export interface VendorsprofileRelations {
  // describe navigational properties here
}

export type VendorsprofileWithRelations = Vendorsprofile & VendorsprofileRelations;
