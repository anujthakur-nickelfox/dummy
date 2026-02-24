import {Getter, inject} from '@loopback/core';
import {BelongsToAccessor, DefaultCrudRepository, repository} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Chefdeliveryslot, ChefdeliveryslotRelations, Deliveryslot, Order} from '../models';
import { DeliveryslotRepository } from './deliveryslot.repository';

export class ChefdeliveryslotRepository extends DefaultCrudRepository<
  Chefdeliveryslot,
  typeof Chefdeliveryslot.prototype.id,
  ChefdeliveryslotRelations
> {
    public readonly deliverySlot: BelongsToAccessor<Deliveryslot, typeof  Chefdeliveryslot.prototype.id>;
  
  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
    @repository.getter('DeliveryslotRepository')
    protected deliverySlotRepositoryGetter: Getter<DeliveryslotRepository>,
  ) {
    super(Chefdeliveryslot, dataSource);

    this.deliverySlot = this.createBelongsToAccessorFor('deliverySlot', deliverySlotRepositoryGetter);
    this.registerInclusionResolver('deliverySlot', this.deliverySlot.inclusionResolver);

  }
}
