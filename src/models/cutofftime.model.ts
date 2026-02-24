import { Entity, model, property, belongsTo } from '@loopback/repository';
import { Mealtype } from './mealtype.model';

@model({ settings: { strict: false, mongodb: { collection: "cutofftimes" }, strictObjectIDCoercion: true } })
export class Cutofftime extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

  @property({
    type: 'string',
  })
  startTime?: string;

  @property({
    type: 'number',
  })
  type?: number;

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

  @belongsTo(() => Mealtype)
  mealtypeId: string;

  constructor(data?: Partial<Cutofftime>) {
    super(data);
  }
}

export interface CutofftimeRelations {
  // describe navigational properties here
}

export type CutofftimeWithRelations = Cutofftime & CutofftimeRelations;
