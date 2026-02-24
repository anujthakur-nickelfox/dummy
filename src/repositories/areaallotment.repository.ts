import {inject, Getter} from '@loopback/core';
import {DefaultCrudRepository, repository, BelongsToAccessor} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Areaallotment, AreaallotmentRelations, User} from '../models';
import {UserRepository} from './user.repository';

export class AreaallotmentRepository extends DefaultCrudRepository<
  Areaallotment,
  typeof Areaallotment.prototype.id,
  AreaallotmentRelations
> {

  public readonly user: BelongsToAccessor<User, typeof Areaallotment.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('UserRepository') protected userRepositoryGetter: Getter<UserRepository>,
  ) {
    super(Areaallotment, dataSource);
    this.user = this.createBelongsToAccessorFor('user', userRepositoryGetter,);
    this.registerInclusionResolver('user', this.user.inclusionResolver);
  }
}
