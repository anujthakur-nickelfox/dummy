import {Getter, inject} from '@loopback/core';
import {BelongsToAccessor, DefaultCrudRepository, HasManyRepositoryFactory, repository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import { AdminPaymentDetail, AdminPaymentMethod, AdminPaymentMethodRelations } from '../models';
import { AdminpaymentdetailRepository } from './adminpaymentdetail.repository';

export class AdminpaymentmethodRepository extends DefaultCrudRepository<
  AdminPaymentMethod,
  typeof AdminPaymentMethod.prototype.id,
  AdminPaymentMethodRelations
> {
  public readonly details: HasManyRepositoryFactory<
    AdminPaymentDetail,
    typeof AdminPaymentMethod.prototype.id
  >;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
    @repository.getter('AdminpaymentdetailRepository')
    protected adminPaymentDetailRepositoryGetter: Getter<AdminpaymentdetailRepository>,
  ) {
    super(AdminPaymentMethod, dataSource);
    this.details = this.createHasManyRepositoryFactoryFor(
      'details',
      adminPaymentDetailRepositoryGetter,
    );
    this.registerInclusionResolver('details', this.details.inclusionResolver);
  }
}

