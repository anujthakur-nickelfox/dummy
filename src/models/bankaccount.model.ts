import {Entity, model, property, belongsTo} from '@loopback/repository';
import {User} from './user.model';

@model({settings: {strict: false, mongodb: {collection: "bankaccounts"}, strictObjectIDCoercion: true}})
export class Bankaccount extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  @belongsTo(() => User)
  userId: string;
  
  [prop: string]: any;

  constructor(data?: Partial<Bankaccount>) {
    super(data);
  }
}

export interface BankaccountRelations {
  // describe navigational properties here
}

export type BankaccountWithRelations = Bankaccount & BankaccountRelations;
