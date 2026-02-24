import {Entity, model, property} from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "chefcutofftimes" }, strictObjectIDCoercion: true } })
export class Chefcutofftime extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

  @property({
    type: 'string',
    required: true,
  })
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





  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Chefcutofftime>) {
    super(data);
  }
}

export interface ChefcutofftimeRelations {
  // describe navigational properties here
}

export type ChefcutofftimeWithRelations = Chefcutofftime & ChefcutofftimeRelations;
