import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { CompanyWallet, CompanyWalletRelations } from '../models';

export class CompanywalletRepository extends DefaultCrudRepository<
  CompanyWallet,
  typeof CompanyWallet.prototype.id,
  CompanyWalletRelations
> {
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
  ) {
    super(CompanyWallet, dataSource);
  }
}
