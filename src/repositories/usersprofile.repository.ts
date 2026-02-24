import {inject, Getter} from '@loopback/core';
import {DefaultCrudRepository, repository, BelongsToAccessor} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Usersprofile, UsersprofileRelations, User} from '../models';
import {UserRepository} from './user.repository';

export class UsersprofileRepository extends DefaultCrudRepository<
  Usersprofile,
  typeof Usersprofile.prototype.id,
  UsersprofileRelations
> {

  public readonly user: BelongsToAccessor<User, typeof Usersprofile.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('UserRepository') protected userRepositoryGetter: Getter<UserRepository>,
  ) {
    super(Usersprofile, dataSource);
    this.user = this.createBelongsToAccessorFor('user', userRepositoryGetter,);
    this.registerInclusionResolver('user', this.user.inclusionResolver);
  }
}
