import {Entity, model, property, hasMany} from '@loopback/repository';
import {Faq} from './faq.model';

@model({settings: {mongodb: {collection: "faqcategories"}, strictObjectIDCoercion: true}})
export class Faqcategory extends Entity {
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
  name: string;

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

  @hasMany(() => Faq)
  faqs: Faq[];

  constructor(data?: Partial<Faqcategory>) {
    super(data);
  }
}

export interface FaqcategoryRelations {
  // describe navigational properties here
}

export type FaqcategoryWithRelations = Faqcategory & FaqcategoryRelations;
