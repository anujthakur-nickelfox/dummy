import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  repository,
  Where,
} from '@loopback/repository';
import {
  post,
  param,
  get,
  getModelSchemaRef,
  patch,
  put,
  del,
  requestBody,
  response,
  HttpErrors,
} from '@loopback/rest';
import { Clientpartners, Company, Contracts } from '../models';
import { ClientpartnersRepository, CompanyRepository, ContractsRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';

export class CompaniesController {
  constructor(
    @repository(CompanyRepository)
    public companyRepository: CompanyRepository,
    @repository(ClientpartnersRepository)
    public clientpartnersRepository: ClientpartnersRepository,
    @repository(ContractsRepository)
    public contractsRepository: ContractsRepository,
  ) { }


  @post('/companies/onboarding')
  @response(200, {
    description: 'Onboard a new company with partners and contracts',
    content: { 'application/json': { schema: {} } },
  })
  async onboardCompany(
    @requestBody({
      description: 'Company onboarding payload',
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['company', 'clientPartners'],
            properties: {
              company: getModelSchemaRef(Company, { exclude: ['id'] }),
              clientPartners: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['name', 'phone', 'commission'],
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                    commission: { type: 'number' },
                    terms: { type: 'string' },
                  },
                },
              },
              contract: {
                type: 'object',
                properties: {
                  documentKey: { type: 'string' },
                  duration: { type: 'number' },
                },
              },
            },
          },
        },
      },
    })
    payload: {
      company: Omit<Company, 'id'>;
      clientPartners: Array<Partial<Clientpartners> & { commission: number }>;
      contract?: Partial<Contracts>;
    },
  ): Promise<object> {
    const now = getUnixTimestamp();

    // =============================
    // 1️⃣ Validate Company
    // =============================
    const { company, clientPartners, contract } = payload;

    if (!company.name || !company.address)
      throw new HttpErrors.BadRequest('Company name and address are required.');

    if (!company.employeeCount || company.employeeCount <= 0)
      throw new HttpErrors.BadRequest('Employee count must be > 0.');

    if (company.gstin && !/^[0-9A-Z]{15}$/.test(company.gstin))
      throw new HttpErrors.BadRequest('Invalid GSTIN format.');

    // Create company
    const createdCompany = await this.companyRepository.create({
      ...company,
      created: now,
      updated: now,
      status: 1,
    });

    // =============================
    // 2️⃣ Validate Client Partners
    // =============================
    if (!clientPartners.length)
      throw new HttpErrors.BadRequest('At least one client partner required.');

    for (const partner of clientPartners) {
      if (!partner.name || !partner.phone)
        throw new HttpErrors.BadRequest('Client partner name and phone required.');

      // Lookup existing partner by phone/email
      let existing = await this.clientpartnersRepository.findOne({
        where: { phone: partner.phone },
      });

      if (!existing) {
        // Create new partner
        existing = await this.clientpartnersRepository.create({
          name: partner.name,
          email: partner.email,
          phone: partner.phone,
          companies: [],
          created: now,
          updated: now,
          status: 1,
        });
      }

      // Add company link if missing
      const alreadyLinked = existing.companies?.find(
        (c: any) => c.companyId === createdCompany.id,
      );

      if (!alreadyLinked) {
        existing.companies.push({
          companyId: createdCompany.id,
          commission: partner.commission,
          terms: partner.terms,
        });

        await this.clientpartnersRepository.updateById(existing.id!, {
          companies: existing.companies,
          updated: now,
        });
      }

      // =============================
      // 3️⃣ Create Contract (if provided)
      // =============================
      if (contract && contract.documentKey) {
        await this.contractsRepository.create({
          userId: 'SYSTEM', // replace with actual admin user id
          companyid: createdCompany.id,
          documentKey: contract.documentKey,
          duration: contract.duration ?? 12,
          contractType: contract.contractType ?? 'Monthly',
          securityDeposit: contract.securityDeposit ?? 0,
          currentConsumption: contract.currentConsumption ?? 0,
          created: now,
          updated: now,
          status: 1,
        });
      }
    }

    return {
      message: 'Company onboarding completed successfully.',
      companyId: createdCompany.id,
    };
  }


  @get('/companies')
  @response(200, {
    description: 'List of companies with verification and status info',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              gstin: { type: 'string' },
              employeeCount: { type: 'number' },
              isVerified: { type: 'boolean' },
              status: { type: 'number' },
              created: { type: 'number' },
            },
          },
        },
      },
    },
  })
  async listCompanies(): Promise<any[]> {
    const companies = await this.companyRepository.find();
    return companies.map(c => ({
      id: c.id,
      name: c.name,
      gstin: c.gstin,
      employeeCount: c.employeeCount,
      contractType: c.contractType,
      securityDeposit:c.securityDeposit,
      isVerified: !!c.isVerified,
      status: c.status ?? 1,
      created: c.created ?? 0,
    }));
  }




  @get('/companies/{id}')
  @response(200, {
    description: 'Company details with client partners and contract info',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            company: getModelSchemaRef(Company, { includeRelations: true }),
            clientPartners: {
              type: 'array',
              items: getModelSchemaRef(Clientpartners),
            },
            contracts: {
              type: 'array',
              items: getModelSchemaRef(Contracts),
            },
          },
        },
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
    @param.filter(Company, { exclude: 'where' })
    filter?: FilterExcludingWhere<Company>
  ): Promise<any> {
    // 1️⃣ Fetch company
    const company = await this.companyRepository.findById(id, filter);
    if (!company) throw new HttpErrors.NotFound('Company not found.');

    // 2️⃣ Fetch client partners linked to this company
    const clientPartners = await this.clientpartnersRepository.find({
      where: { 'companies.companyId': id },
    });

    // Map to include commission info for this company
    const partnersWithCommission = clientPartners.map((p) => {
      const companyLink = p.companies.find((c: any) => c.companyId === id);
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        phone: p.phone,
        commission: companyLink?.commission ?? null,
        terms: companyLink?.terms ?? '',
        created: p.created,
        updated: p.updated,
        status: p.status,
      };
    });

    // 3️⃣ Fetch contracts for this company
    const contracts = await this.contractsRepository.find({
      where: { companyid: id },
    });

    // 4️⃣ Return unified payload
    return {
      ...company,
      clientPartners: partnersWithCommission,
      contracts,
    };
  }


  @patch('/companies/{id}')
  @response(200, {
    description: 'Update an existing company onboarding record',
    content: { 'application/json': { schema: getModelSchemaRef(Company) } },
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['company', 'clientPartners'],
            properties: {
              company: getModelSchemaRef(Company, { partial: true }),
              clientPartners: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['name', 'phone', 'commission'],
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                    commission: { type: 'number' },
                    terms: { type: 'string' },
                  },
                },
              },
              contract: {
                type: 'object',
                properties: {
                  documentKey: { type: 'string' },
                  duration: { type: 'number' },
                },
              },
            },
          },
        },
      },
    })
    payload: {
      company: Partial<Company>;
      clientPartners: Array<Partial<Clientpartners> & { commission: number }>;
      contract?: Partial<Contracts>;
    },
  ): Promise<object> {
    const now = getUnixTimestamp();
    const { company, clientPartners, contract } = payload;

    // 1️⃣ Validate basic fields
    if (!company.name || !company.address)
      throw new HttpErrors.BadRequest('Company name and address are required.');
    if (!company.employeeCount || company.employeeCount <= 0)
      throw new HttpErrors.BadRequest('Employee count must be > 0.');
    if (company.gstin && !/^[0-9A-Z]{15}$/.test(company.gstin))
      throw new HttpErrors.BadRequest('Invalid GSTIN format.');

    // 2️⃣ Ensure company exists
    const existingCompany = await this.companyRepository.findById(id);
    if (!existingCompany) throw new HttpErrors.NotFound('Company not found.');

    // 3️⃣ Update company info
    await this.companyRepository.updateById(id, {
      ...existingCompany,
      ...company,
      updated: now,
    });

    // 4️⃣ Validate client partners
    if (!clientPartners || !clientPartners.length)
      throw new HttpErrors.BadRequest('At least one client partner is required.');

    for (const partner of clientPartners) {
      if (!partner.name || !partner.phone)
        throw new HttpErrors.BadRequest('Client partner name and phone required.');

      // 5️⃣ Find or create partner
      let existingPartner = null;
      if (partner.id) {
        existingPartner = await this.clientpartnersRepository.findById(partner.id);
      } else {
        existingPartner = await this.clientpartnersRepository.findOne({
          where: { phone: partner.phone },
        });
      }

      if (!existingPartner) {
        // Create new partner
        existingPartner = await this.clientpartnersRepository.create({
          name: partner.name,
          email: partner.email,
          phone: partner.phone,
          companies: [],
          created: now,
          updated: now,
          status: 1,
        });
      }

      // 6️⃣ Update company-partner relationship
      const companyLink = existingPartner.companies?.find(
        (c: any) => c.companyId === id,
      );

      if (companyLink) {
        companyLink.commission = partner.commission;
        companyLink.terms = partner.terms;
      } else {
        existingPartner.companies.push({
          companyId: id,
          commission: partner.commission,
          terms: partner.terms,
        });
      }

      await this.clientpartnersRepository.updateById(existingPartner.id!, {
        companies: existingPartner.companies,
        updated: now,
      });

      // 7️⃣ Update or create contract (if provided)
      if (contract && contract.documentKey) {
        const existingContract = await this.contractsRepository.findOne({
          where: {
            companyid: id,
            clientpartnerid: existingPartner.id,
          },
        });

        if (existingContract) {
          await this.contractsRepository.updateById(existingContract.id!, {
            documentKey: contract.documentKey,
            duration: contract.duration ?? existingContract.duration,
            commission: partner.commission,
            contractType: contract.contractType ?? existingContract.contractType,
            securityDeposit: contract.securityDeposit ?? existingContract.securityDeposit,
            currentConsumption: contract.currentConsumption ?? existingContract.currentConsumption,
            updated: now,
          });
        } else {
          await this.contractsRepository.create({
            userId: 'SYSTEM', // replace with actual user ID
            companyid: id,
            documentKey: contract.documentKey,
            duration: contract.duration ?? 12,
            contractType: contract.contractType ?? 'Monthly',
            securityDeposit: contract.securityDeposit ?? 0,
            currentConsumption: contract.currentConsumption ?? 0,
            created: now,
            updated: now,
            status: 1,
          });
        }
      }
    }

    return { message: 'Company updated successfully.' };
  }

}
