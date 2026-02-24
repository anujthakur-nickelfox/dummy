import {Entity, model, property, hasMany} from '@loopback/repository';
import {Deliveryslot} from './deliveryslot.model';
import {Cutofftime} from './cutofftime.model';

@model({settings: {mongodb: {collection: "mealtypes"}, strictObjectIDCoercion: true}})
export class Mealtype extends Entity {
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
  status: number;

  @property({
    type: 'number',
  })
  orderBy: number;

  @property({
    type: 'number',
  })
  created: number;

  @property({
    type: 'number',
  })
  updated?: number;

  @hasMany(() => Deliveryslot)
  deliveryslots: Deliveryslot[];

  @hasMany(() => Cutofftime)
  cutofftimes: Cutofftime[];

  constructor(data?: Partial<Mealtype>) {
    super(data);
  }
}

export interface MealtypeRelations {
  // describe navigational properties here
}

export type MealtypeWithRelations = Mealtype & MealtypeRelations;
