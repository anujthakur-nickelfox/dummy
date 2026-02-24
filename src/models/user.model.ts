import {Entity, model, property, hasMany, hasOne, belongsTo} from '@loopback/repository';
import {Usersprofile} from './usersprofile.model';
import {Role} from './role.model';
import {Bankaccount} from './bankaccount.model';
import {Areaallotment} from './areaallotment.model';
import {Address} from './address.model';
import {Feedback} from './feedback.model';
import {Cart} from './cart.model';
import {Order} from './order.model';

@model({settings: {strict: false, mongodb: {collection: "users"}, strictObjectIDCoercion: true}})
export class User extends Entity {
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
  email?: string;

  @property({
    type: 'string',
  })
  phone?: string;

  @property({
    type: 'string',
  })
  password?: string;

  @property({
    type: 'number',
  })
  authType?: number;//0=email, 1=phone

  @property({
    type: 'string',
  })
  socialmediaId?: string;

  @property({
    type: 'number',
  })
  status?: number;

  @property({
    type: 'number',
  })
  created?: number;

  @property({
    type: 'number',
  })
  updated?: number;

  @hasOne(() => Usersprofile)
  usersprofile: Usersprofile;

  @belongsTo(() => Role)
  roleId: string;

  @hasMany(() => Bankaccount)
  bankaccounts: Bankaccount[];

  @hasMany(() => Areaallotment)
  areaallotments: Areaallotment[];

  @hasMany(() => Address)
  addresses: Address[];

  @hasMany(() => Feedback)
  feedbacks: Feedback[];

  @hasMany(() => Cart)
  carts: Cart[];

  @hasMany(() => Order)
  orders: Order[];
  // Define well-known properties here

  // Indexer property to allow additional data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [prop: string]: any;

  constructor(data?: Partial<User>) {
    super(data);
  }
}

export interface UserRelations {
  // describe navigational properties here
}

export type UserWithRelations = User & UserRelations;
