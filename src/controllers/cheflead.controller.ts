import { post, requestBody, HttpErrors, del, get, param, patch } from '@loopback/rest';
import multer from 'multer';
import XLSX from 'xlsx';
import { repository } from '@loopback/repository';
import { ChefleadRepository } from '../repositories';
import { ChefLead } from '../models';
import { getUnixTimestamp } from '../utils';

const storage = multer.memoryStorage();
const upload = multer({ storage });

export class ChefLeadController {
  constructor(
    @repository(ChefleadRepository)
    public chefLeadRepo: ChefleadRepository,
  ) { }

  @get('/chef-leads')
  async getAll(): Promise<ChefLead[]> {
    return this.chefLeadRepo.find({ order: ['created DESC'] });
  }

  @post('/chef-leads')
  async create(@requestBody() data: ChefLead): Promise<ChefLead> {
    data.created = getUnixTimestamp();
    data.updated = data.created;
    return this.chefLeadRepo.create(data);
  }

  @patch('/chef-leads/{id}')
  async update(@param.path.string('id') id: string, @requestBody() data: Partial<ChefLead>) {
    data.updated = getUnixTimestamp();
    await this.chefLeadRepo.updateById(id, data);
    return { success: true };
  }

  @del('/chef-leads/{id}')
  async delete(@param.path.string('id') id: string) {
    await this.chefLeadRepo.deleteById(id);
    return { success: true };
  }

  @post('/chef-leads/upload', {
    responses: {
      '200': {
        description: 'Bulk upload Chef Leads',
        content: { 'application/json': { schema: { type: 'object' } } },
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
              file: { type: 'string', format: 'binary' },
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

          const workbook = XLSX.read(file.buffer, { type: 'buffer' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(sheet);

          if (!rows.length) throw new HttpErrors.BadRequest('No valid rows found in file');

          const mappedLeads = rows.map((r: any) => ({
            leadId: r['Lead ID'],
            date: r['Date'],
            chefName: r['Chef Name'],
            gender: r['Gender'],
            age: r['Age'],
            contactNumber: r['Contact Number'],
            alternateNumber: r['Alternate Number'],
            email: r['Email ID'],
            address: r['Address'],
            area: r['Area / Locality'],
            cookingType: r['Cooking Type'],
            cuisinesKnown: r['Cuisines Known'],
            familyMembers: Number(r['No. of Members in Family']) || 0,
            kitchenType: r['Kitchen Type'],
            dailyCookingCapacity: r['Daily Cooking Capacity'],
            deliverySlots: r['Delivery Slots Available'],
            hygieneCertification: r['FSSAI / Hygiene Certification'],
            idProof: r['ID Proof Uploaded'],
            kitchenPhotos: r['Kitchen Photos (link)'],
            bankDetailsShared: r['Bank Details Shared'],
            chefInterestSource: r['Chef Interest Source'],
            agentName: r['Agent / Sales Person Name'],
            trainingDone: r['Training / Orientation Done'],
            trialMealGiven: r['Trial Meal Given'],
            tasteFeedback: r['Taste Feedback'],
            menuUploaded: r['Menu Uploaded'],
            appOnboarded: r['App Onboarded?'],
            onboardingStatus: r['Onboarding Status'],
            rejectionReason: r['Reason if Rejected'],
            expectedStartDate: r['Expected Start Date'],
            averageThaliPrice: parseFloat((r['Average Thali Price (₹)'] || '0').toString().replace(/[₹,]/g, '')),
            commissionPercent: parseFloat((r['Commission % (OneMeal)'] || '0').toString().replace('%', '')),
            incentives: r['Incentives'],
            notes: r['Notes'],
            referralSource: r['Referral Source'],
            repeatFollowupDate: r['Repeat Follow-up Date'],
          }));

          for (const lead of mappedLeads) {
            await this.chefLeadRepo.create(lead);
          }

          resolve({ success: true, count: mappedLeads.length });
        } catch (e) {
          reject(e);
        }
      });
    });
  }

  @get('/chef-leads/export')
  async export(): Promise<Buffer> {
    const data = await this.chefLeadRepo.find();
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leads');
    return XLSX.write(wb, {bookType: 'xlsx', type: 'buffer'});
  }
}
