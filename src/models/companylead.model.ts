import {Entity, model, property} from '@loopback/repository';
import { getUnixTimestamp } from '../utils';

@model({settings: {mongodb: {collection: 'companyLeads'}}})
export class CompanyLead extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', default: () => 'C-' + Date.now()})
  leadId?: string;

  @property({type: 'string'}) leadType?: string;
  @property({type: 'string'}) organisationName?: string;
  @property({type: 'string'}) contactPerson?: string;
  @property({type: 'string'}) designation?: string;
  @property({type: 'string'}) mobileNumber?: string;
  @property({type: 'string'}) alternateNumber?: string;
  @property({type: 'string'}) email?: string;
  @property({type: 'string'}) address?: string;
  @property({type: 'string'}) area?: string;
  @property({type: 'number'}) employeeCount?: number;
  @property({type: 'string'}) mealType?: string;
  @property({type: 'number'}) avgMealsPerDay?: number;
  @property({type: 'string'}) budgetPerMeal?: string;
  @property({type: 'string'}) preferredCuisine?: string;
  @property({type: 'string'}) deliverySlots?: string;
  @property({type: 'string'}) contactedBy?: string;
  @property({type: 'string'}) leadSource?: string;
  @property({type: 'string'}) discussionSummary?: string;
  @property({type: 'string'}) siteVisitRequired?: string;
  @property({type: 'string'}) nextFollowUpDate?: string;
  @property({type: 'string'}) leadStatus?: string;
  @property({type: 'string'}) commissionType?: string;
  @property({type: 'string'}) commissionValue?: string;
  @property({type: 'string'}) paymentTerms?: string;
  @property({type: 'string'}) specialNotes?: string;
  @property({type: 'string'}) decisionMakerAvailability?: string;
  @property({type: 'string'}) agreementStatus?: string;
  @property({type: 'string'}) startDate?: string;
  @property({type: 'number'}) estimatedMonthlyValue?: number;
  @property({type: 'string'}) uploadedDocs?: string;
  @property({type: 'number', default: () => getUnixTimestamp()}) created?: number;
  @property({type: 'number', default: () => getUnixTimestamp()}) updated?: number;

  constructor(data?: Partial<CompanyLead>) {
    super(data);
  }
}


export interface CompanyleadRelations {
  // describe navigational properties here
}

export type CompanyleadWithRelations = CompanyLead & CompanyleadRelations;
