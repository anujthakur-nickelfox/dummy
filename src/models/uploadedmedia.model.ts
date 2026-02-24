import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "uploadedmedias"}, strictObjectIDCoercion: true}})
export class Uploadedmedia extends Entity {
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
  name?: string;

  @property({
    type: 'number',
  })
  mediaType?: number;

  @property({
    type: 'number',
  })
  relatedType?: number;

  @property({
    type: 'string',
  })
  relatedId?: string;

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

  constructor(data?: Partial<Uploadedmedia>) {
    super(data);
  }
}

export interface UploadedmediaRelations {
  // describe navigational properties here
}

export type UploadedmediaWithRelations = Uploadedmedia & UploadedmediaRelations;
