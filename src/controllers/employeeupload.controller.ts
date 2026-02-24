import { post, response, param, RestBindings, Request, HttpErrors, get, getModelSchemaRef, Response, patch, requestBody } from '@loopback/rest';
import { inject, service } from '@loopback/core';
import * as XLSX from 'xlsx';
import multer from 'multer';
import { promisify } from 'util';
import { EmployeeRepository, EmployeeuploadlogRepository, } from '../repositories';
import { repository } from '@loopback/repository';
import { Employee, EmployeeUploadLog } from '../models';
import { getUnixTimestamp } from '../utils';
import { SenderEmailService } from '../services';

export class EmployeeUploadController {
  constructor(
    @repository(EmployeeRepository)
    private employeeRepository: EmployeeRepository,
    @repository(EmployeeuploadlogRepository)
    private uploadLogRepository: EmployeeuploadlogRepository,
    @service(SenderEmailService)
    private emailService:SenderEmailService
  ) { }

  private multerHandler = multer({ storage: multer.memoryStorage() }).single('file');

  @post('/companies/{companyId}/employees/upload')
  @response(200, { description: 'Bulk upload employees for a company' })
  async uploadEmployees(
    @param.path.string('companyId') companyId: string,
    @inject(RestBindings.Http.REQUEST) request: Request,
  ): Promise<object> {
    await promisify(this.multerHandler)(request, {} as any);
    const file = (request as any).file;
    if (!file) throw new HttpErrors.BadRequest('No file uploaded');

    // Parse Excel
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, {
  header: 0,
  defval: "",
  blankrows: false,
});

    if (!rows.length) throw new HttpErrors.BadRequest('Empty Excel file');

    const now = getUnixTimestamp();

    // Fetch existing active employees
    const existing = await this.employeeRepository.find({
      where: { companyId, status: 1 },
    });

    // Deactivate old entries
    if (existing.length > 0) {
      const ids = existing.map(e => e.id);
      await this.employeeRepository.updateAll(
        { status: 0, updated: now },
        { id: { inq: ids } },
      );
    }

    // Insert new entries
    const newEmployees = rows.map((row: any) => ({
      companyId,
      employeeId: '' + row['Employee Id'],
      name: row['Name'],
      email: row['Email'],
      phone: row['Phone'],
      department: row['Department'],
      designation: row['Designation'],
      password: Math.random().toString(36).slice(-8),
      status: 1,
      created: now,
      updated: now,
    }));

    let fixedEmployees = newEmployees.filter((item) => item.name)
    await this.employeeRepository.createAll(fixedEmployees);

    let emailpromises = [];
    fixedEmployees.forEach((employee) => {
      emailpromises.push(this.emailService.sendPasswordEmail(employee.email, employee.name, employee.password));
    });

    Promise.all(fixedEmployees).then((data:any) => {

    }).catch((err) => {
      console.log(err.toString());
    })
    // Log upload activity
    await this.uploadLogRepository.create({
      companyId,
      oldData: existing,
      newData: fixedEmployees,
      timestamp: now,
      uploadedBy: 'SYSTEM',
    });

    return {
      message: `Employee upload complete.`,
      replaced: existing.length,
      inserted: fixedEmployees.length,
    };
  }

  @get('/companies/{companyId}/employees')
  @response(200, {
    description: 'List employees for a company',
    content: {
      'application/json': {
        schema: { type: 'array', items: getModelSchemaRef(Employee) },
      },
    },
  })
  async getEmployees(
    @param.path.string('companyId') companyId: string,
  ): Promise<Employee[]> {
    return this.employeeRepository.find({
      where: { companyId, status: 1 }, // active ones
      order: ['updated DESC'],
    });
  }

  @get('/companies/{companyId}/employees/export')
  @response(200, {
    description: 'Export employees as Excel file',
    content: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  async exportEmployees(
    @param.path.string('companyId') companyId: string,
    @inject(RestBindings.Http.RESPONSE) res: Response, // no OpenAPI metadata on this
  ): Promise<void> {
    const employees = await this.employeeRepository.find({ where: { companyId, status: 1 } });
    if (!employees.length) throw new HttpErrors.NotFound('No employees found');

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(employees);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');

    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    res.setHeader('Content-Disposition', `attachment; filename=employees_${companyId}.xlsx`);
    res.contentType('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  }

  @get('/companies/{companyId}/employee-logs')
  @response(200, {
    description: 'Employee upload logs for a company',
    content: { 'application/json': { schema: { type: 'array', items: getModelSchemaRef(EmployeeUploadLog) } } },
  })
  async getEmployeeLogs(
    @param.path.string('companyId') companyId: string,
  ): Promise<EmployeeUploadLog[]> {
    return this.uploadLogRepository.find({
      where: { companyId },
      order: ['timestamp DESC'],
    });
  }

  @patch('/employees/{id}/status')
  @response(200, {
    description: 'Employee activation/deactivation',
    content: { 'application/json': { schema: getModelSchemaRef(Employee) } },
  })
  async updateStatus(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: { status: { type: 'number' } },
            required: ['status'],
          },
        },
      },
    })
    body: { status: number },
  ): Promise<void> {
    await this.employeeRepository.updateById(id, { status: body.status });
  }

  @patch('/employees/{id}/regenerate-password')
  @response(200, {
    description: 'Regenerate employee password',
    content: { 'application/json': { schema: { type: 'object', properties: { password: { type: 'string' } } } } },
  })
  async regeneratePassword(@param.path.string('id') id: string): Promise<{ password: string }> {
    const newPassword = Math.random().toString(36).slice(-8);
    await this.employeeRepository.updateById(id, { password: newPassword });
    
    const employee = await this.employeeRepository.findById(id);
    await this.emailService.sendPasswordEmail(employee.email, employee.name, newPassword);

    return { password: newPassword };
  }

}
