import {Entity, model, property} from '@loopback/repository';

@model({settings: {strict: false, mongodb: {collection: "companies"}, strictObjectIDCoercion: true}})
export class Company extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @property({
    type: 'string',
    required: true,
  })
  name: string;

  @property({
    type: 'string',
    required: true,
  })
  address: string;

  @property({
    type: 'string',
  })
  website?: string;

  @property({
    type: 'number',
    required: true,
  })
  employeeCount: number;

  @property({
    type: 'boolean',
    required: true,
    default:false
  })
  isVerified?: boolean;

  @property({
    type:'array',
    itemType:'string'
  })
  documents?:Array<string>;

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

  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<Company>) {
    super(data);
  }
}

export interface CompanyRelations {
  // describe navigational properties here
}

export type CompanyWithRelations = Company & CompanyRelations;
