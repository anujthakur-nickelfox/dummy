import {belongsTo, Entity, model, property} from '@loopback/repository';
import { Deliveryslot } from './deliveryslot.model';

@model({settings: {strict: false}})
export class Chefdeliveryslot extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @belongsTo(() => Deliveryslot,{name:"deliverySlot"})
  slotId: string;

  @property({
    type: 'string',
    required: true,
  })
  chefId: string;

  @property({
    type: 'string',
    required: true,
  })
  mealtypeId: string;

  @property({
    type: 'string',
    required: true,
  })
  created: number;

  @property({
    type: 'number',
  })
  updated?: number;

  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Chefdeliveryslot>) {
    super(data);
  }
}

export interface ChefdeliveryslotRelations {
  // describe navigational properties here
}

export type ChefdeliveryslotWithRelations = Chefdeliveryslot & ChefdeliveryslotRelations;
