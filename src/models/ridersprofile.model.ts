import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "ridersprofile"}, strictObjectIDCoercion: true}})
export class Ridersprofile extends Entity {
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
  fatherName?: string;

  @property({
    type: 'string',
  })
  dob?: string;

  @property({
    type: 'string',
  })
  whatsapp?: string;

  @property({
    type: 'string',
  })
  languages?: string;

  @property({
    type: 'string',
  })
  emergencyContactName?: string;

  @property({
    type: 'string',
  })
  emergencyContactNumber?: string;

  @property({
    type: 'string',
  })
  bloodGroup?: string;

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

  constructor(data?: Partial<Ridersprofile>) {
    super(data);
  }
}

export interface RidersprofileRelations {
  // describe navigational properties here
}

export type RidersprofileWithRelations = Ridersprofile & RidersprofileRelations;
