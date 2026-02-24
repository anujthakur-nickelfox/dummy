import {repository} from '@loopback/repository';
import {post, get, param, requestBody, response, HttpErrors} from '@loopback/rest';
import {VerificationLog} from '../models';
import { CompanyRepository, VerificationlogRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';
import { authenticate } from '@loopback/authentication';
import { inject } from '@loopback/core';
import { SecurityBindings, UserProfile } from '@loopback/security';

export class VerificationLogController {
  constructor(
    @repository(VerificationlogRepository)
    public verificationLogRepository: VerificationlogRepository,
    @repository(CompanyRepository)
    public companyRepository: CompanyRepository,
  ) {}

  @post('/verification-logs')
  @response(200, {
    description: 'Create verification log entry',
    content: {'application/json': {schema: {'x-ts-type': VerificationLog}}},
  })
  async create(
    @requestBody({
      required: true,
      content: {'application/json': {schema: {'x-ts-type': VerificationLog}}},
    })
    log: Omit<VerificationLog, 'id'>,
  ): Promise<VerificationLog> {
    if (!log.companyId || !log.actionType)
      throw new HttpErrors.BadRequest('companyId and actionType are required');

    log.created = getUnixTimestamp();
    log.updated = getUnixTimestamp();
    return this.verificationLogRepository.create(log);
  }

  @get('/verification-logs/{companyId}')
  @response(200, {
    description: 'Get verification logs for a company',
    content: {
      'application/json': {
        schema: {type: 'array', items: {'x-ts-type': VerificationLog}},
      },
    },
  })
  async findByCompany(
    @param.path.string('companyId') companyId: string,
  ): Promise<VerificationLog[]> {
    return this.verificationLogRepository.find({
      where: {companyId},
      order: ['created DESC'],
    });
  }

  @post('/companies/{companyId}/verify-documents')
  @response(200, {
    description: 'Document verification status updated successfully',
    content: {'application/json': {schema: {type: 'object'}}},
  })
  @authenticate('jwt')
  async verifyDocuments(
    @inject(SecurityBindings.USER) currentUser: UserProfile,
    @param.path.string('companyId') companyId: string,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['documentsStatus', 'verifiedBy'],
            properties: {
              documentsStatus: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['documentKey', 'status'],
                  properties: {
                    documentKey: {type: 'string'},
                    status: {type: 'string'},
                    remarks: {type: 'string'},
                  },
                },
              },
              verifiedBy: {type: 'string'},
            },
          },
        },
      },
    })
    payload: {documentsStatus: any[]; verifiedBy: string},
  ): Promise<{message: string}> {
    const {documentsStatus, verifiedBy} = payload;

    if (!Array.isArray(documentsStatus) || !documentsStatus.length) {
      throw new Error('No documents provided for verification');
    }

    const company = await this.companyRepository.findById(companyId);
    if (!company) throw new Error('Company not found');

    // Update company’s documentsStatus field
    company.documentsStatus = documentsStatus.map((d) => ({
      ...d,
      verifiedBy: currentUser.name,
      verifiedAt: getUnixTimestamp(),
    }));
    company.updated = getUnixTimestamp();
    await this.companyRepository.updateById(companyId, company);

    // Log verification events
    const logs = documentsStatus.map((doc) => ({
      companyId,
      documentKey: doc.documentKey,
      status: doc.status,
      remarks: doc.remarks || '',
      verifiedBy,
      isApproved:doc.status == "Verified",
      created: getUnixTimestamp(),
    }));

    await this.verificationLogRepository.createAll(logs);

    return {message: 'Document verification statuses updated and logged successfully'};
  }
}
