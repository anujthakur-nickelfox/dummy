import {inject, Getter} from '@loopback/core';
import {DefaultCrudRepository, repository, BelongsToAccessor} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Cutofftime, CutofftimeRelations, Mealtype} from '../models';
import {MealtypeRepository} from './mealtype.repository';

export class CutofftimeRepository extends DefaultCrudRepository<
  Cutofftime,
  typeof Cutofftime.prototype.id,
  CutofftimeRelations
> {

  public readonly mealtype: BelongsToAccessor<Mealtype, typeof Cutofftime.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('MealtypeRepository') protected mealtypeRepositoryGetter: Getter<MealtypeRepository>,
  ) {
    super(Cutofftime, dataSource);
    this.mealtype = this.createBelongsToAccessorFor('mealtype', mealtypeRepositoryGetter,);
    this.registerInclusionResolver('mealtype', this.mealtype.inclusionResolver);
  }
}
