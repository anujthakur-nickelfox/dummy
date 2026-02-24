import { Entity, model, property } from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "chefdiscounts" }, strictObjectIDCoercion: true } })
export class Chefdiscount extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

  @property({ type: 'string', required: true })
  chefId: string;

  @property({ type: 'number', required: true })
  mealCount: number;

  @property({ type: 'number', required: true })
  discountPercent: number;
  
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

  constructor(data?: Partial<Chefdiscount>) {
    super(data);
  }
}

export interface ChefdiscountRelations {
  // describe navigational properties here
}

export type ChefdiscountWithRelations = Chefdiscount & ChefdiscountRelations;
