import {Entity, model, property} from '@loopback/repository';
import {getUnixTimestamp} from '../utils';

@model({settings: {mongodb: {collection: 'chefLeads'}}})
export class ChefLead extends Entity {
  @property({type: 'string', id: true, generated: true})
  id?: string;

  @property({type: 'string', default: () => 'CH-' + Date.now()})
  leadId?: string;

  @property({type: 'string'}) date?: string;
  @property({type: 'string'}) chefName?: string;
  @property({type: 'string'}) gender?: string;
  @property({type: 'number'}) age?: number;
  @property({type: 'string'}) contactNumber?: string;
  @property({type: 'string'}) alternateNumber?: string;
  @property({type: 'string'}) email?: string;
  @property({type: 'string'}) address?: string;
  @property({type: 'string'}) area?: string;
  @property({type: 'string'}) cookingType?: string;
  @property({type: 'string'}) cuisinesKnown?: string;
  @property({type: 'number'}) familyMembers?: number;
  @property({type: 'string'}) kitchenType?: string;
  @property({type: 'string'}) dailyCookingCapacity?: string;
  @property({type: 'string'}) deliverySlots?: string;
  @property({type: 'string'}) hygieneCertification?: string;
  @property({type: 'string'}) idProof?: string;
  @property({type: 'string'}) kitchenPhotos?: string;
  @property({type: 'string'}) bankDetailsShared?: string;
  @property({type: 'string'}) chefInterestSource?: string;
  @property({type: 'string'}) agentName?: string;
  @property({type: 'string'}) trainingDone?: string;
  @property({type: 'string'}) trialMealGiven?: string;
  @property({type: 'string'}) tasteFeedback?: string;
  @property({type: 'string'}) menuUploaded?: string;
  @property({type: 'string'}) appOnboarded?: string;
  @property({type: 'string'}) onboardingStatus?: string;
  @property({type: 'string'}) rejectionReason?: string;
  @property({type: 'string'}) expectedStartDate?: string;
  @property({type: 'number'}) averageThaliPrice?: number;
  @property({type: 'number'}) commissionPercent?: number;
  @property({type: 'string'}) incentives?: string;
  @property({type: 'string'}) notes?: string;
  @property({type: 'string'}) referralSource?: string;
  @property({type: 'string'}) repeatFollowupDate?: string;
  @property({type: 'number', default: () => getUnixTimestamp()}) created?: number;
  @property({type: 'number', default: () => getUnixTimestamp()}) updated?: number;

  constructor(data?: Partial<ChefLead>) {
    super(data);
  }
}

export interface ChefleadRelations {
  // describe navigational properties here
}

export type ChefleadWithRelations = ChefLead & ChefleadRelations;
