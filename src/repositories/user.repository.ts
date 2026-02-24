import {inject, Getter} from '@loopback/core';
import {DefaultCrudRepository, repository, HasManyRepositoryFactory, HasOneRepositoryFactory, BelongsToAccessor} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {User, UserRelations, Usersprofile, Role, Bankaccount, Areaallotment, Address, Feedback, Cart, Order} from '../models';
import {UsersprofileRepository} from './usersprofile.repository';
import {RoleRepository} from './role.repository';
import {BankaccountRepository} from './bankaccount.repository';
import {AreaallotmentRepository} from './areaallotment.repository';
import {AddressRepository} from './address.repository';
import {FeedbackRepository} from './feedback.repository';
import {CartRepository} from './cart.repository';
import {OrderRepository} from './order.repository';

export class UserRepository extends DefaultCrudRepository<
  User,
  typeof User.prototype.id,
  UserRelations
> {

  public readonly usersprofile: HasOneRepositoryFactory<Usersprofile, typeof User.prototype.id>;

  public readonly role: BelongsToAccessor<Role, typeof User.prototype.id>;

  public readonly bankaccounts: HasManyRepositoryFactory<Bankaccount, typeof User.prototype.id>;

  public readonly areaallotments: HasManyRepositoryFactory<Areaallotment, typeof User.prototype.id>;

  public readonly addresses: HasManyRepositoryFactory<Address, typeof User.prototype.id>;

  public readonly feedbacks: HasManyRepositoryFactory<Feedback, typeof User.prototype.id>;

  public readonly carts: HasManyRepositoryFactory<Cart, typeof User.prototype.id>;

  public readonly orders: HasManyRepositoryFactory<Order, typeof User.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('UsersprofileRepository') protected usersprofileRepositoryGetter: Getter<UsersprofileRepository>, @repository.getter('RoleRepository') protected roleRepositoryGetter: Getter<RoleRepository>, @repository.getter('BankaccountRepository') protected bankaccountRepositoryGetter: Getter<BankaccountRepository>, @repository.getter('AreaallotmentRepository') protected areaallotmentRepositoryGetter: Getter<AreaallotmentRepository>, @repository.getter('AddressRepository') protected addressRepositoryGetter: Getter<AddressRepository>, @repository.getter('FeedbackRepository') protected feedbackRepositoryGetter: Getter<FeedbackRepository>, @repository.getter('CartRepository') protected cartRepositoryGetter: Getter<CartRepository>, @repository.getter('OrderRepository') protected orderRepositoryGetter: Getter<OrderRepository>,
  ) {
    super(User, dataSource);
    this.orders = this.createHasManyRepositoryFactoryFor('orders', orderRepositoryGetter,);
    this.registerInclusionResolver('orders', this.orders.inclusionResolver);
    this.carts = this.createHasManyRepositoryFactoryFor('carts', cartRepositoryGetter,);
    this.registerInclusionResolver('carts', this.carts.inclusionResolver);
    this.feedbacks = this.createHasManyRepositoryFactoryFor('feedbacks', feedbackRepositoryGetter,);
    this.registerInclusionResolver('feedbacks', this.feedbacks.inclusionResolver);
    this.addresses = this.createHasManyRepositoryFactoryFor('addresses', addressRepositoryGetter,);
    this.registerInclusionResolver('addresses', this.addresses.inclusionResolver);
    this.areaallotments = this.createHasManyRepositoryFactoryFor('areaallotments', areaallotmentRepositoryGetter,);
    this.registerInclusionResolver('areaallotments', this.areaallotments.inclusionResolver);
    this.bankaccounts = this.createHasManyRepositoryFactoryFor('bankaccounts', bankaccountRepositoryGetter,);
    this.registerInclusionResolver('bankaccounts', this.bankaccounts.inclusionResolver);
    this.role = this.createBelongsToAccessorFor('role', roleRepositoryGetter,);
    this.registerInclusionResolver('role', this.role.inclusionResolver);
    this.usersprofile = this.createHasOneRepositoryFactoryFor('usersprofile', usersprofileRepositoryGetter);
    this.registerInclusionResolver('usersprofile', this.usersprofile.inclusionResolver);
  }
}
