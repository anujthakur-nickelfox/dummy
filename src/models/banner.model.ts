import {Entity, model, property} from '@loopback/repository';

@model({settings: {strict: false, mongodb: {collection: "banners"}, strictObjectIDCoercion: true}})
export class Banner extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectId'}
  })
  id?: string;

  [prop: string]: any;

  constructor(data?: Partial<Banner>) {
    super(data);
  }
}

export interface BannerRelations {
  // describe navigational properties here
}

export type BannerWithRelations = Banner & BannerRelations;
