import { repository } from '@loopback/repository';
import { post, get, param, requestBody, response, HttpErrors, RestBindings, Response } from '@loopback/rest';
import { EmployeeWallet, EmployeeWalletLog } from '../models';
import { CompanywalletRepository, EmployeeRepository, EmployeewalletlogRepository, EmployeewalletRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';
import * as XLSX from 'xlsx';
import { inject } from '@loopback/core';
import { authenticate } from '@loopback/authentication';
import { SecurityBindings, UserProfile } from '@loopback/security';

export class EmployeeWalletController {
  constructor(
    @repository(EmployeewalletRepository)
    public employeeWalletRepository: EmployeewalletRepository,
    @repository(EmployeewalletlogRepository)
    public logRepo: EmployeewalletlogRepository,
    @repository(CompanywalletRepository)
    public companyWalletRepository: CompanywalletRepository,
    @repository(EmployeeRepository)
    public employeeRepository: EmployeeRepository,
  ) { }

  // Get employees and their wallet balance
  @get('/companies/{companyId}/employee-wallets')
  @response(200, { description: 'List of employee wallets' })
  async getEmployeeWallets(@param.path.string('companyId') companyId: string) {
    const employees = await this.employeeRepository.find({ where: { companyId, status: 1 } });
    const wallets = await this.employeeWalletRepository.find({ where: { companyId } });

    return employees.map(emp => ({
      ...emp,
      walletBalance: wallets.find(w => w.employeeId.toString() === emp.id?.toString())?.balance || 0, //690345abea0ffce174afdec3
    }));
  }

  // Load wallet for one or multiple employees
  @post('/companies/{companyId}/employee-wallets/load')
  @authenticate('jwt')
  @response(200, { description: 'Load amount into employee wallets' })
  async loadWallet(
    @inject(SecurityBindings.USER) currentUser: UserProfile,
    @param.path.string('companyId') companyId: string,
    @requestBody() payload: { employeeIds: string[]; amount: number; performedBy: string; mode: 'bulk' | 'single' },
  ) {
    const companyWallet = await this.companyWalletRepository.findOne({ where: { companyId: companyId.toString() } });
    if (!companyWallet) {
      throw new HttpErrors.NotFound('Company wallet not found.');
    }

    const totalAmount = payload.amount * payload.employeeIds.length;
    if ((companyWallet.balance ?? 0) < totalAmount) {
      throw new HttpErrors.BadRequest('Insufficient company wallet balance.');
    }

    // Fetch employees for names (denormalization)
    const employees = await this.employeeRepository.find({
      where: { id: { inq: payload.employeeIds.map(id => id.toString()) } },
    });

    const empMap = new Map(employees.map(e => [e.id!.toString(), e.name]));

    for (const employeeId of payload.employeeIds) {
      const wallet = await this.employeeWalletRepository.findOne({
        where: { employeeId: employeeId.toString(), companyId: companyId.toString() },
      });

      const newBalance = (wallet?.balance || 0) + payload.amount;

      if (wallet) {
        await this.employeeWalletRepository.updateById(wallet.id!, {
          balance: newBalance,
          updated: getUnixTimestamp(),
        });
      } else {
        await this.employeeWalletRepository.create({
          companyId: companyId.toString(),
          employeeId: employeeId.toString(),
          balance: payload.amount,
          created: getUnixTimestamp(),
          updated: getUnixTimestamp(),
        });
      }

      await this.logRepo.create({
        employeeId: employeeId.toString(),
        companyId: companyId.toString(),
        employeeName: empMap.get(employeeId.toString()) ?? 'Unknown',
        amount: payload.amount,
        mode: payload.mode,
        performedBy: currentUser.name,
        created: getUnixTimestamp(),
      });
    }

    // Update company wallet balance
    await this.companyWalletRepository.updateAll(
      {
        balance: (companyWallet.balance ?? 0) - totalAmount,
        updated: getUnixTimestamp(),
      },
      { companyId: companyId.toString() },
    );

    return { message: 'Employee wallets loaded successfully' };

  }

  @get('/companies/{companyId}/employee-wallets/logs')
  @response(200, { description: 'Get employee wallet transaction logs' })
  async getLogs(@param.path.string('companyId') companyId: string) {
    return this.logRepo.find({ where: { companyId }, order: ['created DESC'] });
  }

@get('/companies/{companyId}/employee-wallet-logs/export')
  @response(200, {
    description: 'Export employee wallet logs as Excel',
  })
  async exportLogs(
    @param.path.string('companyId') companyId: string,
    @inject(RestBindings.Http.RESPONSE) res: Response,
  ): Promise<void> {
    const logs = await this.logRepo.find({ where: { companyId } });
    if (!logs.length) throw new HttpErrors.NotFound('No logs found');

    const data = logs.map(l => ({
      Employee: l.employeeName ?? l.employeeId,
      Amount: l.amount,
      Mode: l.mode,
      PerformedBy: l.performedBy,
      Date: new Date(l.created ?? 0).toLocaleString(),
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Wallet Logs');
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

    res.setHeader('Content-Disposition', `attachment; filename=wallet_logs_${companyId}.xlsx`);
    res.contentType('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  }

}
