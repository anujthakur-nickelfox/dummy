import { repository } from '@loopback/repository';
import { post, get, param, requestBody, response, HttpErrors } from '@loopback/rest';
import { CompanyWallet, WalletTransactionLog } from '../models';
import { CompanywalletRepository, WallettransactionlogsRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';
import { authenticate } from '@loopback/authentication';
import { inject } from '@loopback/core';
import { SecurityBindings, UserProfile } from '@loopback/security';

export class CompanyWalletController {
  constructor(
    @repository(CompanywalletRepository)
    public walletRepo: CompanywalletRepository,
    @repository(WallettransactionlogsRepository)
    public logRepo: WallettransactionlogsRepository,
  ) { }

  /** ------------------------
   *  Create Wallet for Company
   *  ------------------------ */
  @post('/wallets/{companyId}/create')
  @response(200, {
    description: 'Create wallet for a company',
    content: { 'application/json': { schema: { 'x-ts-type': CompanyWallet } } },
  })
  async createWallet(@param.path.string('companyId') companyId: string) {
    const existing = await this.walletRepo.findOne({ where: { companyId } });
    if (existing) throw new HttpErrors.BadRequest('Wallet already exists for this company');

    const wallet = await this.walletRepo.create({
      companyId,
      balance: 0,
      monthlyLimit: 0,
      created: getUnixTimestamp(),
      updated: getUnixTimestamp(),
    });

    return { message: 'Wallet created successfully', wallet };
  }

  /** ------------------------
   *  Load Amount into Wallet
   *  ------------------------ */
  @post('/wallets/{companyId}/load')
  @response(200, {
    description: 'Load funds into a company wallet',
  })
  @authenticate('jwt')
  async loadWallet(
    @inject(SecurityBindings.USER) currentUser: UserProfile,

    @param.path.string('companyId') companyId: string,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              amount: { type: 'number' },
              paymentMode: { type: 'string' },
              referenceId: { type: 'string' },
              remarks: { type: 'string' },
              performedBy: { type: 'string' },
              bankDetails: {
                type: 'object',
                properties: {
                  bankName: { type: 'string' },
                  accountNumber: { type: 'string' },
                  ifscCode: { type: 'string' },
                  transactionDate: { type: 'string' },
                },
              },
            },
            required: ['amount', 'paymentMode'],
          },
        },
      },
    })
    body: {
      amount: number;
      paymentMode: string;
      referenceId?: string;
      remarks?: string;
      performedBy?: string;
      bankDetails?: object;
    },
  ) {
    if (body.amount <= 0) throw new HttpErrors.BadRequest('Amount must be greater than zero');

    let wallet = await this.walletRepo.findOne({ where: { companyId } });
    if (!wallet) throw new HttpErrors.NotFound('Company wallet not found');

    wallet.balance = (wallet.balance || 0) + body.amount;
    wallet.updated = getUnixTimestamp();
    await this.walletRepo.updateById(wallet.id!, wallet);

    await this.logRepo.create(
      new WalletTransactionLog({
        companyId,
        transactionType: 'CREDIT',
        amount: body.amount,
        referenceId: body.referenceId,
        remarks: body.remarks || 'Wallet credited',
        performedBy: currentUser.name,
        paymentMode: body.paymentMode,
        bankDetails: body.bankDetails,
        status: 1,
        created: getUnixTimestamp(),
      }),
    );

    return { message: 'Wallet credited successfully', newBalance: wallet.balance };
  }

  /** ------------------------
   *  Get Company Wallet
   *  ------------------------ */
  @get('/wallets/{companyId}')
  @response(200, {
    description: 'Get company wallet details',
  })
  async getWallet(@param.path.string('companyId') companyId: string) {
    const wallet = await this.walletRepo.findOne({ where: { companyId } });
    if (!wallet) throw new HttpErrors.NotFound('Wallet not found');
    return wallet;
  }

  /** ------------------------
   *  Get Transaction Logs
   *  ------------------------ */
  @get('/wallets/{companyId}/logs')
  @response(200, {
    description: 'Get company wallet transaction history',
  })
  async getWalletLogs(@param.path.string('companyId') companyId: string) {
    return this.logRepo.find({
      where: { companyId },
      order: ['created DESC'],
    });
  }
}
