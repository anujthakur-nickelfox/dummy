import { Entity, model, property } from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "leaves" }, strictObjectIDCoercion: true } })
export class Leave extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

  [prop: string]: any;

  constructor(data?: Partial<Leave>) {
    super(data);
  }
}

export interface LeaveRelations {
  // describe navigational properties here
}

export type LeaveWithRelations = Leave & LeaveRelations;
