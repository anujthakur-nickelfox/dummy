import { inject, Getter} from '@loopback/core';
import { DefaultCrudRepository, repository, BelongsToAccessor} from '@loopback/repository';
import { OnemealDataSource } from '../datasources';
import { Deliveryslot, DeliveryslotRelations, Mealtype} from '../models';
import {MealtypeRepository} from './mealtype.repository';

export class DeliveryslotRepository extends DefaultCrudRepository<
  Deliveryslot,
  typeof Deliveryslot.prototype.id,
  DeliveryslotRelations
> {

  public readonly mealtype: BelongsToAccessor<Mealtype, typeof Deliveryslot.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('MealtypeRepository') protected mealtypeRepositoryGetter: Getter<MealtypeRepository>,
  ) {
    super(Deliveryslot, dataSource);
    this.mealtype = this.createBelongsToAccessorFor('mealtype', mealtypeRepositoryGetter,);
    this.registerInclusionResolver('mealtype', this.mealtype.inclusionResolver);
  }
}
