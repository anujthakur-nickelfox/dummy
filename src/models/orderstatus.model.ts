import {Entity, model, property} from '@loopback/repository';

@model()
export class Orderstatus extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @property({
    type: 'number',
  })
  status: number;

  @property({
    type: 'number',
  })
  created: number;

  constructor(data?: Partial<Orderstatus>) {
    super(data);
  }
}

export interface OrderstatusRelations {
  // describe navigational properties here
}

export type OrderstatusWithRelations = Orderstatus & OrderstatusRelations;
