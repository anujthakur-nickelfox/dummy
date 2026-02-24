import {inject, Getter} from '@loopback/core';
import {
  DefaultCrudRepository,
  repository,
  BelongsToAccessor,
  HasManyRepositoryFactory
} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {
  Order,
  OrderRelations,
  User,
  Orderpoint,
  Deliveryslot,
  Mealtype,
  Employee,
  Feedback
} from '../models';
import {
  UserRepository,
  MealtypeRepository,
  OrderpointRepository,
  DeliveryslotRepository,
  EmployeeRepository,
  FeedbackRepository
} from './';

export class OrderRepository extends DefaultCrudRepository<
  Order,
  typeof Order.prototype.id,
  OrderRelations
> {
  public readonly employee: BelongsToAccessor<Employee, typeof Order.prototype.id>;
  public readonly chef: BelongsToAccessor<User, typeof Order.prototype.id>;
  public readonly mealType: BelongsToAccessor<Mealtype, typeof Order.prototype.id>;
  public readonly orderPoint: BelongsToAccessor<Orderpoint, typeof Order.prototype.id>;
  public readonly deliverySlot: BelongsToAccessor<Deliveryslot, typeof Order.prototype.id>;
  public readonly feedback: HasManyRepositoryFactory<Feedback, typeof Order.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource,
    @repository.getter('EmployeeRepository')
    protected employeeRepositoryGetter: Getter<EmployeeRepository>,
     @repository.getter('UserRepository')
    protected userRepositoryGetter: Getter<UserRepository>,
    @repository.getter('MealtypeRepository')
    protected mealTypeRepositoryGetter: Getter<MealtypeRepository>,
    @repository.getter('OrderpointRepository')
    protected orderPointRepositoryGetter: Getter<OrderpointRepository>,
    @repository.getter('DeliveryslotRepository')
    protected deliverySlotRepositoryGetter: Getter<DeliveryslotRepository>,
    @repository.getter('FeedbackRepository')
    protected feedbackRepositoryGetter: Getter<FeedbackRepository>, 
  ) {
    super(Order, dataSource);

    // 👇 Define relations
    this.employee = this.createBelongsToAccessorFor('employee', employeeRepositoryGetter);
    this.registerInclusionResolver('employee', this.employee.inclusionResolver);

    this.chef = this.createBelongsToAccessorFor('chef', userRepositoryGetter);
    this.registerInclusionResolver('chef', this.chef.inclusionResolver);

    this.mealType = this.createBelongsToAccessorFor('mealType', mealTypeRepositoryGetter);
    this.registerInclusionResolver('mealType', this.mealType.inclusionResolver);

    this.orderPoint = this.createBelongsToAccessorFor('orderPoint', orderPointRepositoryGetter);
    this.registerInclusionResolver('orderPoint', this.orderPoint.inclusionResolver);

    this.deliverySlot = this.createBelongsToAccessorFor('deliverySlot', deliverySlotRepositoryGetter);
    this.registerInclusionResolver('deliverySlot', this.deliverySlot.inclusionResolver);

    this.feedback = this.createHasManyRepositoryFactoryFor('feedback',feedbackRepositoryGetter,);
    this.registerInclusionResolver('feedback', this.feedback.inclusionResolver);
  }

  // ✅ Enhanced version with safe update and status tracking
  async logOrderStatusChange(orderId: string, logEntry: any) {
    const order = await this.findById(orderId);
    const newLog = {
      status: logEntry.status,
      color: logEntry.color,
      updatedBy: logEntry.updatedBy || 'system',
      timestamp: new Date().toISOString(),
      note: logEntry.note || '',
    };

    const updatedHistory = [...(order.history || []), newLog];

    await this.updateById(orderId, {
      history: updatedHistory,
      updated: Math.floor(Date.now() / 1000),
    });

    return newLog; // optional return for confirmation
  }
}
