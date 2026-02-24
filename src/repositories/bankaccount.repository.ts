import {inject, Getter} from '@loopback/core';
import {DefaultCrudRepository, repository, BelongsToAccessor} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Bankaccount, BankaccountRelations, User} from '../models';
import {UserRepository} from './user.repository';

export class BankaccountRepository extends DefaultCrudRepository<
  Bankaccount,
  typeof Bankaccount.prototype.id,
  BankaccountRelations
> {

  public readonly user: BelongsToAccessor<User, typeof Bankaccount.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('UserRepository') protected userRepositoryGetter: Getter<UserRepository>,
  ) {
    super(Bankaccount, dataSource);
    this.user = this.createBelongsToAccessorFor('user', userRepositoryGetter,);
    this.registerInclusionResolver('user', this.user.inclusionResolver);
  }
}
