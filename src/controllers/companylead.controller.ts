import {
  post, get, patch, param, requestBody, response,
  HttpErrors
} from '@loopback/rest';
import {CompanyLead} from '../models';
import {inject} from '@loopback/core';
import {repository} from '@loopback/repository';
import * as XLSX from 'xlsx';
import { CompanyleadRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';
import multer from 'multer';

const storage = multer.memoryStorage();
const upload = multer({storage});


export class CompanyLeadController {
  constructor(
    @repository(CompanyleadRepository)
    public companyLeadRepo: CompanyleadRepository
  ) {}

  @get('/company-leads')
  @response(200)
  async find(): Promise<CompanyLead[]> {
    return this.companyLeadRepo.find({order: ['created DESC']});
  }

  @post('/company-leads')
  @response(200)
  async create(@requestBody() data: CompanyLead) {
    data.created = getUnixTimestamp();
    data.updated = getUnixTimestamp();
    return this.companyLeadRepo.create(data);
  }

  @patch('/company-leads/{id}')
  @response(204)
  async update(
    @param.path.string('id') id: string,
    @requestBody() data: Partial<CompanyLead>,
  ) {
    data.updated = getUnixTimestamp();
    await this.companyLeadRepo.updateById(id, data);
    return {success: true};
  }


@post('/company-leads/upload', {
  responses: {
    '200': {
      description: 'Bulk upload leads',
      content: {'application/json': {schema: {type: 'object'}}},
    },
  },
})
async bulkUpload(
  @requestBody({
    description: 'Excel file to upload',
    required: true,
    content: {
      'multipart/form-data': {
        'x-parser': 'stream',
        schema: {
          type: 'object',
          properties: {
            file: {type: 'string', format: 'binary'},
          },
        },
      },
    },
  })
  request: any,
): Promise<any> {
  return new Promise((resolve, reject) => {
    upload.single('file')(request, {} as any, async (err: any) => {
      try {
        if (err) throw err;
        const file = request.file;
        if (!file?.buffer) throw new HttpErrors.BadRequest('Invalid or missing file');

        const workbook = XLSX.read(file.buffer, {type: 'buffer'});
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        if (!rows.length) throw new HttpErrors.BadRequest('No valid rows found in file');

        const mappedLeads = rows.map((r: any) => ({
          leadId: r['Lead ID'],
          leadType: r['Lead Type'],
          organisationName: r['Name of Organisation'],
          contactPerson: r['Contact Person Name'],
          designation: r['Designation'],
          mobileNumber: r['Mobile Number'],
          alternateNumber: r['Alternate Number'],
          email: r['Email ID'],
          address: r['Address'],
          area: r['Area / Locality'],
          employeeCount: Number(r['No. of Employees / Students / Residents']) || 0,
          mealType: r['Meal Requirement Type'],
          avgMealsPerDay: Number(r['Avg. Meals per Day']) || 0,
          budgetPerMeal: r['Budget per Meal (₹)']?.toString(),
          preferredCuisine: r['Preferred Cuisine'],
          deliverySlots: r['Delivery Slots Needed'],
          contactedBy: r['Contacted By (Sales Agent Name)'],
          leadSource: r['Lead Source'],
          discussionSummary: r['Discussion Summary'],
          siteVisitRequired: r['Site Visit Required?'],
          nextFollowUpDate: r['Next Follow-Up Date'],
          leadStatus: r['Lead Status'],
          commissionType: r['Commission Type'],
          commissionValue: r['Commission Amount / %']?.toString(),
          paymentTerms: r['Payment Terms'],
          specialNotes: r['Special Notes'],
          decisionMakerAvailability: r['Decision Maker Availability'],
          agreementStatus: r['Agreement Status'],
          startDate: r['Start Date (if confirmed)'],
          estimatedMonthlyValue: parseFloat((r['Estimated Monthly Value (₹)'] || '0').toString().replace(/[₹,]/g, '')),
          uploadedDocs: r['Uploaded Documents (link/path)'],
        }));

        for (const lead of mappedLeads) {
          await this.companyLeadRepo.create(lead);
        }

        resolve({success: true, count: mappedLeads.length});
      } catch (e) {
        reject(e);
      }
    });
  });
}


  @get('/company-leads/export')
  async export(): Promise<Buffer> {
    const data = await this.companyLeadRepo.find();
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leads');
    return XLSX.write(wb, {bookType: 'xlsx', type: 'buffer'});
  }
}
