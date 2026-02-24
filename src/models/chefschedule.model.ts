import { belongsTo, Entity, model, property } from '@loopback/repository';
import { Mealtype } from './mealtype.model';

@model({ settings: { strict: false, mongodb: { collection: "chefschedules" }, strictObjectIDCoercion: true } })
export class Chefschedule extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

  @property({ type: 'string', required: true })
  chefId: string;

  @property({ type: 'string', required: true })
  date: string; // YYYY-MM-DD

  @belongsTo(() => Mealtype)
  mealTypeId:string;
  
  @property({ type: 'number', default: 0 })
  orders?: number;

  @property({ type: 'number', required: true })
  limit: number;

  @property({ type: 'boolean', default: false })
  isDefaultLimit?: boolean;

  @property({
    type: 'number',
  })
  created?: number;

  @property({
    type: 'number',
  })
  updated?: number;

  @property({
    type: 'number',
  })
  status?: number;

  [prop: string]: any;

  constructor(data?: Partial<Chefschedule>) {
    super(data);
  }
}

export interface ChefscheduleRelations {
  // describe navigational properties here
}

export type ChefscheduleWithRelations = Chefschedule & ChefscheduleRelations;
