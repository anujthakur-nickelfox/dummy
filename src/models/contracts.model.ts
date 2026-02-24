import { Entity, model, property } from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "contracts" }, strictObjectIDCoercion: true } })
export class Contracts extends Entity {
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
  userId: string;

  @property({
    type: 'string',
  })
  clientpartnerid?: string;

  @property({
    type: 'string',
  })
  companyid?: string;

  @property({
    type: 'string',
  })
  documentKey?: string;

  @property({
    type: 'number',
  })
  duration?: number;

  @property({
    type: 'number',
  })
  commission?: number;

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
    default: 1,
  })
  status?: number;

  @property({
    type: 'string',
    required: true,
  })
  contractType: string; // Monthly / Quarterly / Half-Yearly / Yearly

  @property({
    type: 'number',
    default: 0,
  })
  securityDeposit?: number;

  @property({
    type: 'number',
    default: 0,
  })
  currentConsumption?: number;
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Contracts>) {
    super(data);
  }
}

export interface ContractsRelations {
  // describe navigational properties here
}

export type ContractsWithRelations = Contracts & ContractsRelations;
