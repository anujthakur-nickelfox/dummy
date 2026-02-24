import { Entity, model, property } from '@loopback/repository';

@model({ settings: { strict: false, mongodb: { collection: "salaries" }, strictObjectIDCoercion: true } })
export class Salary extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

  [prop: string]: any;

  constructor(data?: Partial<Salary>) {
    super(data);
  }
}

export interface SalaryRelations {
  // describe navigational properties here
}

export type SalaryWithRelations = Salary & SalaryRelations;
