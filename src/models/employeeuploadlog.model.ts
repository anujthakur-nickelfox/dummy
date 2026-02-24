import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: 'employeeuploadlogs'}}})
export class EmployeeUploadLog extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', required: true})
  companyId: string;

  @property({type: 'string'})
  uploadedBy?: string;

  @property({type: 'number', default: () => Date.now()})
  timestamp?: number;

  @property({type: 'array', itemType: 'any'})
  oldData?: any[];

  @property({type: 'array', itemType: 'any'})
  newData?: any[];

  constructor(data?: Partial<EmployeeUploadLog>) {
    super(data);
  }
}


export interface EmployeeuploadlogRelations {
  // describe navigational properties here
}

export type EmployeeuploadlogWithRelations = EmployeeUploadLog & EmployeeuploadlogRelations;
