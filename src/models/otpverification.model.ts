import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "otpverifications"}, strictObjectIDCoercion: true}})
export class Otpverification extends Entity {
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
  email?: string;

  @property({
    type: 'string',
  })
  phone?: string;

  @property({
    type: 'number',
  })
  otp?: number;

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

  constructor(data?: Partial<Otpverification>) {
    super(data);
  }
}

export interface OtpverificationRelations {
  // describe navigational properties here
}

export type OtpverificationWithRelations = Otpverification & OtpverificationRelations;
