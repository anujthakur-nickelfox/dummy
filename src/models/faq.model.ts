import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "faqs"}, strictObjectIDCoercion: true}})
export class Faq extends Entity {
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
  question?: string;

  @property({
    type: 'string',
  })
  answer?: string;

  @property({
    type: 'number',
  })
  type: number;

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

  @property({
    type: 'string',
  })
  faqcategoryId?: string;

  constructor(data?: Partial<Faq>) {
    super(data);
  }
}

export interface FaqRelations {
  // describe navigational properties here
}

export type FaqWithRelations = Faq & FaqRelations;
