import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "settings"}, strictObjectIDCoercion: true}})
export class Setting extends Entity {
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
  settingKey?: string;

  @property({
    type: 'string',
  })
  settingValue?: string;

  @property({
    type: 'string',
  })
  settingRef?: string;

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

  constructor(data?: Partial<Setting>) {
    super(data);
  }
}

export interface SettingRelations {
  // describe navigational properties here
}

export type SettingWithRelations = Setting & SettingRelations;
