import { Entity, model, property } from '@loopback/repository';

@model({ settings: { mongodb: { collection: 'verificationlogs' }, strictObjectIDCoercion: true } })
export class VerificationLog extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property({
    type: 'string',
    required: true,
  })
  companyId: string;

  @property({
    type: 'string',
  })
  verifiedBy?: string; // User ID or Admin ID

  @property({ type: 'string' })
  documentKey?: string; // ✅ Add this

  @property({
    type: 'string',
  })
  actionType?: string; // e.g. "Document Check", "Address Proof", "Contract Verified"

  @property({
    type: 'string',
  })
  remarks?: string;

  @property({
    type: 'boolean',
    default: false,
  })
  isApproved?: boolean;

  @property({
    type: 'number',
  })
  created?: number;

  @property({
    type: 'number',
  })
  updated?: number;

  @property({
    type: 'string',
    default: "Pending",
  })
  status?: string;

  [prop: string]: any;

  constructor(data?: Partial<VerificationLog>) {
    super(data);
  }
}

export interface VerificationlogRelations { }
export type VerificationLogWithRelations = VerificationLog & VerificationlogRelations;
