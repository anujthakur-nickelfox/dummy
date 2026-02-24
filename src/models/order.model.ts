import { Entity, model, property, belongsTo, hasMany } from '@loopback/repository';
import { User } from './user.model';
import { Mealtype } from './mealtype.model';
import { Orderpoint } from './orderpoint.model';
import { Deliveryslot } from './deliveryslot.model';
import { Employee } from './employee.model';
import { Feedback } from './feedback.model';

@model({ settings: { strict: false, mongodb: { collection: "orders" }, strictObjectIDCoercion: true } })
export class Order extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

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

  @belongsTo(() => Employee, { name: 'employee' })
  userId: string;

  @belongsTo(() => User, { name: 'chef' })
  chefId: string;

  @belongsTo(() => Mealtype)
  mealTypeId: string;

  @belongsTo(() => Orderpoint)
  orderPointId: string;

  @belongsTo(() => Deliveryslot)
  deliverySlotId: string;


  @hasMany(() => Feedback, { keyTo: "orderId" })
  feedback: any;

  @property({
    type: 'array',
    itemType: 'object',
    jsonSchema: {
      properties: {
        status: { type: 'string' },
        color: { type: 'string' },
        updatedBy: { type: 'string' },
        timestamp: { type: 'string', format: 'date-time' },
        note: { type: 'string' },
      },
    },
  })
  history?: {
    status: string;
    color: string;
    updatedBy?: string;
    timestamp: string;
    note?: string;
  }[];


  @property({ type: 'number', default: 0 })
  refundedAmount?: number;

  @property({ type: 'boolean', default: false })
  isRefunded?: boolean;


  @property({
    type: 'object',
  })
  media?: {
    beforePacking?: {
      key: string;
      url: string;
      uploadedAt: number;
      uploadedBy: string; // chefId / bot
    };
    afterPacking?: {
      key: string;
      url: string;
      uploadedAt: number;
      uploadedBy: string;
    };
  };

  @property({
    type: 'array',
    itemType: 'object',
  })
  refundHistory?: {
    amount: number;
    reason?: string;
    initiatedBy: string; // chefId / adminId / bot
    channel: 'admin' | 'whatsapp';
    created: number;
  }[];


  [prop: string]: any;

  constructor(data?: Partial<Order>) {
    super(data);
  }
}

export interface OrderRelations {
  // describe navigational properties here
}

export type OrderWithRelations = Order & OrderRelations;
