import {inject, Getter} from '@loopback/core';
import {DefaultCrudRepository, repository, HasManyRepositoryFactory} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Mealtype, MealtypeRelations, Deliveryslot, Cutofftime} from '../models';
import {DeliveryslotRepository} from './deliveryslot.repository';
import {CutofftimeRepository} from './cutofftime.repository';

export class MealtypeRepository extends DefaultCrudRepository<
  Mealtype,
  typeof Mealtype.prototype.id,
  MealtypeRelations
> {

  public readonly deliveryslots: HasManyRepositoryFactory<Deliveryslot, typeof Mealtype.prototype.id>;

  public readonly cutofftimes: HasManyRepositoryFactory<Cutofftime, typeof Mealtype.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('DeliveryslotRepository') protected deliveryslotRepositoryGetter: Getter<DeliveryslotRepository>, @repository.getter('CutofftimeRepository') protected cutofftimeRepositoryGetter: Getter<CutofftimeRepository>,
  ) {
    super(Mealtype, dataSource);
    this.cutofftimes = this.createHasManyRepositoryFactoryFor('cutofftimes', cutofftimeRepositoryGetter,);
    this.registerInclusionResolver('cutofftimes', this.cutofftimes.inclusionResolver);
    this.deliveryslots = this.createHasManyRepositoryFactoryFor('deliveryslots', deliveryslotRepositoryGetter,);
    this.registerInclusionResolver('deliveryslots', this.deliveryslots.inclusionResolver);
  }
}
