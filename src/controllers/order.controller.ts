import { authenticate } from '@loopback/authentication';
import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  repository,
  Where,
} from '@loopback/repository';
import {
  post,
  param,
  get,
  getModelSchemaRef,
  patch,
  put,
  del,
  requestBody,
  response,
  HttpErrors,
} from '@loopback/rest';
import { Order } from '../models';
import { AdminusersRepository, CartRepository, EmployeeRepository, EmployeewalletlogRepository, EmployeewalletRepository, OrderRepository } from '../repositories';
import { SecurityBindings, UserProfile } from '@loopback/security';
import { inject, service } from '@loopback/core';
import { getUnixTimestamp } from '../utils';
import { NotificationService } from '../services';
export class OrderController {
  constructor(
    @repository(OrderRepository)
    public orderRepository: OrderRepository,
    @repository(EmployeeRepository)
    public employeeRepository: EmployeeRepository,
    @repository(AdminusersRepository)
    public adminusersRepository: AdminusersRepository,
    @repository(CartRepository)
    public cartRepository: CartRepository,
    @repository(EmployeewalletRepository)
    public employeeWalletRepository: EmployeewalletRepository,
    @repository(EmployeewalletlogRepository)
    public employeewalletlogRepository: EmployeewalletlogRepository,
    @service(NotificationService)
    public notificationService: NotificationService,
  ) { }

  @post('/orders')
  @response(200, {
    description: 'Bulk create orders with wallet deduction',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Order),
        },
      },
    },
  })
  @authenticate('jwt')
  async createAll(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'array',
            items: getModelSchemaRef(Order, {
              title: 'NewOrder',
              exclude: ['id'],
            }),
          },
        },
      },
    })
    orders: Omit<Order, 'id'>[],
  ): Promise<Order[]> {
    if (!Array.isArray(orders) || !orders.length) {
      throw new HttpErrors.BadRequest('No orders provided.');
    }

    const now = getUnixTimestamp();

    // ✅ Get employee info
    const employee = await this.employeeRepository.findOne({
      where: { id: currentUser.id, status: 1 },
    });
    if (!employee) throw new HttpErrors.NotFound('Employee not found.');

    // ✅ Calculate total amount for all orders
    const totalOrderAmount = orders.reduce((sum, order) => sum + (order.totalAmount ?? 0), 0);

    // ✅ Fetch wallet
    const wallet = await this.employeeWalletRepository.findOne({
      where: {
        employeeId: currentUser.id.toString(),
        companyId: employee.companyId.toString(),
      },
    });

    if (!wallet || (wallet.balance ?? 0) < totalOrderAmount) {
      throw new HttpErrors.BadRequest('Insufficient wallet balance.');
    }

    // ✅ Deduct wallet balance
    const newBalance = (wallet.balance ?? 0) - totalOrderAmount;
    await this.employeeWalletRepository.updateById(wallet.id!, {
      balance: newBalance,
      updated: now,
    });

    // ✅ Log the transaction
    await this.employeewalletlogRepository.create({
      employeeId: currentUser.id.toString(),
      companyId: employee.companyId.toString(),
      employeeName: `${employee.name ?? 'Unknown'}`,
      amount: totalOrderAmount,
      mode: 'debit',
      performedBy: currentUser.id.toString(),
      created: now,
    });

    // ✅ Mark cart items inactive
    const cartIds = orders.flatMap(o => o.cartIds ?? []);
    if (cartIds.length) {
      await this.cartRepository.updateAll(
        { status: 0 },
        { id: { inq: cartIds } },
      );
    }

    const cart = await this.cartRepository.findOne({
      where: {
        id: cartIds[0]
      }
    })

    // ✅ Prepare orders for DB insertion
    const formattedOrders = orders.map(o => ({
      ...o,
      isSubscription: cart?.isSubscription,
      cartIds: undefined,
      companyId: employee.companyId.toString(),
      userId: currentUser.id,
      status: 1,
      created: now,
    }));

    const createdOrders = await this.orderRepository.createAll(formattedOrders);

    return createdOrders;
  }

  @get('/orders')
  @response(200, {
    description: 'Array of Order model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Order, { includeRelations: true }),
        },
      },
    },
  })
  @authenticate('jwt')
  async find(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.query.object('filter') filter?: any,
    @param.query.string('companyId') companyId?: string,
    @param.query.number('from') from?: number,
    @param.query.number('to') to?: number,
  ): Promise<Order[]> {
    let where: any = {};
    const include = [
      {
        relation: 'employee'
      },
      {
        relation: 'chef',
        scope: {
          include: [{ relation: 'usersprofile' }],
        },
      },

      {
        relation: 'orderPoint',
        scope: {
          fields: ['name', 'location'],
        },
      },
      {
        relation: 'mealType',
        scope: {
          fields: ['id', 'name'],
        },
      },
      {
        relation: 'deliverySlot',
        scope: {
          fields: ['startTime', 'endTime'],
        },
      },
      {
        relation: 'feedback'
      }
    ];

    // if(currentUser.type == 3 || currentUser.type == 4){
    //   where.chefs = {
    //     elemMatch: {
    //       id: {eq: currentUser.id}
    //     }
    //   }
    // }
    // if(currentUser.type == 1 || currentUser.type == 2){
    //   where.chefs = {
    //     elemMatch: {
    //       id: {inq: filter.chefIds}
    //     }
    //   }
    // }
    if (filter?.chefIds && filter.chefIds.length > 0) {
      where.chefId = {
        inq: filter.chefIds
      }
    }
    if (currentUser.type == 5) {
      where.userId = currentUser.id;
    }
    // new optional filters
    if (companyId) where.companyId = companyId;
    if (from && to) where.created = { between: [from, to] };
    else if (from) where.created = { gte: from };
    else if (to) where.created = { lte: to };


    return this.orderRepository.find({
      include: include,
      where: where,
    });
  }


  @get('/user/orders')
  @response(200, {
    description: 'Array of Order model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Order, { includeRelations: true }),
        },
      },
    },
  })
  @authenticate('jwt')
  async findUserOrders(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.query.object('filter') filter?: any,
    @param.query.string('companyId') companyId?: string,
    @param.query.number('from') from?: number,
    @param.query.number('to') to?: number,
  ): Promise<Order[]> {
    let where: any = {};
    const include = [
      {
        relation: 'employee'
      },
      {
        relation: 'chef',
        scope: {
          include: [{ relation: 'usersprofile' }],
        },
      },

      {
        relation: 'orderPoint',
        scope: {
          fields: ['name', 'location'],
        },
      },
      {
        relation: 'mealType',
        scope: {
          fields: ['id', 'name'],
        },
      },
      {
        relation: 'deliverySlot',
        scope: {
          fields: ['startTime', 'endTime'],
        },
      },
      {
        relation: 'feedback'
      }
    ];
    if (filter?.chefIds && filter.chefIds.length > 0) {
      where.chefs = {
        elemMatch: {
          id: { inq: filter.chefIds }
        }
      }
    }
    where.userId = currentUser.id;
    // new optional filters
    if (companyId) where.companyId = companyId;
    if (from && to) where.created = { between: [from, to] };
    else if (from) where.created = { gte: from };
    else if (to) where.created = { lte: to };


    return this.orderRepository.find({
      include: include,
      where: where,
    });
  }


  @get('/orders/{id}')
  @response(200, {
    description: 'Order model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Order, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Order> {
    let include = [
      {
        relation: 'user',
        scope: {
          include: [
            {
              relation: 'usersprofile'
            }
          ]
        }
      },

    ]
    return this.orderRepository.findById(id, {
      include: include,
    });
  }

  @patch('/orders/{id}')
  @response(200, {
    description: 'Order updated with correct wallet adjustments',
  })
  @authenticate('jwt')
  async updateOrderById(
    @inject(SecurityBindings.USER) currentUser: UserProfile,
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Order, { partial: true }),
        },
      },
    })
    payload: Partial<Order>,
  ): Promise<Order> {

    const now = getUnixTimestamp();

    // 1) Fetch existing order
    const existing = await this.orderRepository.findById(id);
    if (!existing) throw new HttpErrors.NotFound('Order not found.');

    // 2) Validate employee & wallet
    const employee = await this.employeeRepository.findOne({
      where: { id: currentUser.id, status: 1 },
    });
    if (!employee) throw new HttpErrors.NotFound('Employee not found.');

    const wallet = await this.employeeWalletRepository.findOne({
      where: {
        employeeId: currentUser.id.toString(),
        companyId: employee.companyId.toString(),
      },
    });
    if (!wallet) throw new HttpErrors.NotFound('Wallet not found.');

    // 3) Compute price difference
    const oldTotal = Number(existing.totalAmount || 0);
    const newTotal = Number(payload.totalAmount ?? oldTotal);
    const diff = newTotal - oldTotal;

    // 4) Extra payment
    if (diff > 0) {
      if (wallet.balance! < diff) {
        throw new HttpErrors.BadRequest('Insufficient wallet balance.');
      }

      await this.employeeWalletRepository.updateById(wallet.id!, {
        balance: wallet.balance! - diff,
        updated: now,
      });

      await this.employeewalletlogRepository.create({
        employeeId: currentUser.id.toString(),
        companyId: employee.companyId.toString(),
        employeeName: employee.name ?? 'Unknown',
        mode: 'debit',
        amount: diff,
        remarks: `Extra payment for order update #${id}`,
        performedBy: currentUser.id.toString(),
        created: now,
      });
    }

    // 5) Refund
    if (diff < 0) {
      const refund = Math.abs(diff);

      await this.employeeWalletRepository.updateById(wallet.id!, {
        balance: wallet.balance! + refund,
        updated: now,
      });

      await this.employeewalletlogRepository.create({
        employeeId: currentUser.id.toString(),
        companyId: employee.companyId.toString(),
        employeeName: employee.name ?? 'Unknown',
        mode: 'credit',
        amount: refund,
        remarks: `Refund for order update #${id}`,
        performedBy: currentUser.id.toString(),
        created: now,
      });
    }

    // 6) Remove frontend-specific UI fields
    delete payload.changed;
    delete payload.isRefund;
    delete payload.isExtra;
    delete payload.walletDeduction;
    delete payload.deliveryCharge;
    delete payload.subtotal;
    delete payload.totalPayable;
    delete payload.insufficientWallet;

    payload.totalAmount = payload.totalAmount - (payload.refundAmount ?? 0) + (payload.extraAmount ?? 0)
    // 7) Save updated order
    payload.updated = now;
    await this.orderRepository.updateById(id, payload);

    return this.orderRepository.findById(id);
  }

  @patch('/orders/{id}/cancel')
  @response(200, {
    description: 'Order cancellation + refund processed',
    content: { 'application/json': { schema: { type: 'object' } } }
  })
  @authenticate('jwt')
  async cancelOrder(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.path.string('id') id: string
  ): Promise<any> {

    const now = getUnixTimestamp();

    // 1️⃣ Fetch the order
    const order = await this.orderRepository.findById(id);
    if (!order) throw new HttpErrors.NotFound('Order not found');

    if (order.status === -1) {
      throw new HttpErrors.BadRequest('Order is already cancelled.');
    }

    // 2️⃣ Fetch employee & wallet
    const employee = await this.employeeRepository.findOne({
      where: { id: currentUser.id }
    });
    if (!employee) throw new HttpErrors.NotFound('Employee not found.');

    const wallet = await this.employeeWalletRepository.findOne({
      where: {
        employeeId: currentUser.id.toString(),
        companyId: employee.companyId.toString()
      }
    });

    if (!wallet) {
      throw new HttpErrors.BadRequest('Wallet not found.');
    }

    // 3️⃣ Refund amount = order.totalAmount
    const refundAmount = Number(order.totalAmount ?? 0);

    if (refundAmount <= 0) {
      throw new HttpErrors.BadRequest('This order has no refundable amount.');
    }

    const newBalance = (wallet.balance ?? 0) + refundAmount;

    // 4️⃣ Update wallet
    await this.employeeWalletRepository.updateById(wallet.id!, {
      balance: newBalance,
      updated: now
    });

    // 5️⃣ Log refund
    await this.employeewalletlogRepository.create({
      employeeId: currentUser.id.toString(),
      companyId: employee.companyId.toString(),
      employeeName: employee.name ?? '',
      amount: refundAmount,
      mode: 'credit',
      remarks: `Order #${id} cancelled — refund processed`,
      performedBy: currentUser.id.toString(),
      created: now
    });

    let notify = await this.notificationService.sendToExternalId(currentUser.id, `Order #${id.slice(-6)} cancelled — refund processed`, `The amount of Rs. ${refundAmount} has been refunded to your wallet. It will get reflected in a few hours.`);

    // 6️⃣ Cancel the order
    await this.orderRepository.updateById(id, {
      status: -1,
      updated: now
    });

    return {
      message: 'Order cancelled and refund processed successfully.',
      refundAmount,
      newWalletBalance: newBalance
    };
  }






  /**
  * Admin creates an order on behalf of a user (employee)
  */
  @post('/orders/admin-create')
  @response(200, {
    description: 'Admin-created Order instance',
    content: { 'application/json': { schema: getModelSchemaRef(Order) } },
  })
  @authenticate('jwt')
  async adminCreate(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Order, {
            title: 'AdminCreateOrder',
            exclude: ['id'],
          }),
        },
      },
    })
    order: Omit<Order, 'id'>,
  ): Promise<Order> {

    // ensure required fields are present
    if (!order.userId || !order.companyId || !order.chefId) {
      throw new HttpErrors.BadRequest('Missing required fields: userId, companyId, chefId.');
    }

    order.status = 1;
    order.created = getUnixTimestamp();

    return this.orderRepository.create(order);
  }

  @patch('/orders/{id}/status')
  @response(200, {
    description: 'Order status updated and logged',
  })
  @authenticate('jwt')
  async updateStatus(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['status'],
            properties: {
              status: { type: 'string' },
              color: { type: 'string' },
              note: { type: 'string' },
            },
          },
        },
      },
    })
    body: { status: string; color?: string; note?: string },
  ): Promise<void> {

    let order = await this.orderRepository.findById(id);
    if (order) {
      let user = await this.employeeRepository.findById(order.userId);
      if (user) {
        let notify = await this.notificationService.sendToExternalId(user?.id ?? "", `Order #${id.slice(-6)}  has been updated`, `The order status has been successfully changed to ${body.status}`);
      }
    }
    await this.orderRepository.logOrderStatusChange(id, {
      status: body.status,
      color: body.color,
      note: body.note,
      updatedBy: currentUser.id, // or get from auth context
    });
  }

  @post('/orders/{id}/refund')
  @response(200, {
    description: 'Partial refund processed successfully',
  })
  @authenticate('jwt')
  async refundOrder(
    @inject(SecurityBindings.USER) currentUser: UserProfile,
    @param.path.string('id') orderId: string,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['amount'],
            properties: {
              amount: { type: 'number', minimum: 1 },
              reason: { type: 'string' },
              channel: { type: 'string', enum: ['admin', 'whatsapp'] },
            },
          },
        },
      },
    })
    body: {
      amount: number;
      reason?: string;
      channel?: 'admin' | 'whatsapp';
    },
  ): Promise<any> {

    const now = getUnixTimestamp();
    const refundAmount = Number(body.amount);

    if (refundAmount <= 0) {
      throw new HttpErrors.BadRequest('Invalid refund amount.');
    }

    // 1️⃣ Fetch order
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new HttpErrors.NotFound('Order not found.');
    }

    const totalPaid = Number(order.totalAmount ?? 0);
    const alreadyRefunded = Number(order.refundedAmount ?? 0);
    const refundable = totalPaid - alreadyRefunded;

    if (refundable <= 0) {
      throw new HttpErrors.BadRequest('Order is already fully refunded.');
    }

    if (refundAmount > refundable) {
      throw new HttpErrors.BadRequest(
        `Maximum refundable amount is ${refundable}.`,
      );
    }

    // 2️⃣ Fetch employee & wallet
    const employee = await this.employeeRepository.findOne({
      where: { id: order.userId },
    });
    if (!employee) {
      throw new HttpErrors.NotFound('Employee not found.');
    }

    const wallet = await this.employeeWalletRepository.findOne({
      where: {
        employeeId: order.userId.toString(),
        companyId: employee.companyId.toString(),
      },
    });

    if (!wallet) {
      throw new HttpErrors.BadRequest('Wallet not found.');
    }

    // 3️⃣ Credit wallet
    const newBalance = (wallet.balance ?? 0) + refundAmount;

    await this.employeeWalletRepository.updateById(wallet.id!, {
      balance: newBalance,
      updated: now,
    });

    // 4️⃣ Wallet log
    await this.employeewalletlogRepository.create({
      employeeId: order.userId.toString(),
      companyId: employee.companyId.toString(),
      employeeName: employee.name ?? '',
      amount: refundAmount,
      mode: 'credit',
      remarks: body.reason ?? `Refund for order #${orderId}`,
      performedBy: currentUser.id.toString(),
      created: now,
    });

    // 5️⃣ Update order refund info
    const updatedRefundedAmount = alreadyRefunded + refundAmount;

    const user = await this.adminusersRepository.findById(currentUser.id)
    await this.orderRepository.updateById(orderId, {
      refundedAmount: updatedRefundedAmount,
      isRefunded: updatedRefundedAmount >= totalPaid,
      refundHistory: [
        ...(order.refundHistory ?? []),
        {
          amount: refundAmount,
          reason: body.reason,
          initiatedBy: user?.name ?? currentUser.id,
          channel: body.channel ?? 'admin',
          created: now,
        },
      ],
      updated: now,
    });

    // 6️⃣ Notify user
    await this.notificationService.sendToExternalId(
      order.userId,
      `Refund processed for Order #${orderId.slice(-6)}`,
      `₹${refundAmount} has been refunded to your wallet.`,
    );

    return {
      message: 'Refund processed successfully.',
      refundedAmount: refundAmount,
      totalRefunded: updatedRefundedAmount,
      walletBalance: newBalance,
    };
  }

@patch('/orders/{id}/media')
@authenticate('jwt')
async attachOrderMedia(
  @param.path.string('id') orderId: string,
  @requestBody({
    content: {
      'application/json': {
        schema: {
          type: 'object',
          required: ['type', 'key', 'url'],
          properties: {
            type: { enum: ['beforePacking', 'afterPacking'] },
            key: { type: 'string' },
            url: { type: 'string' },
          },
        },
      },
    },
  })
  body: { type: 'beforePacking' | 'afterPacking'; key: string; url: string },
) {
  const now = getUnixTimestamp();

  const order = await this.orderRepository.findById(orderId);
  if (!order) throw new HttpErrors.NotFound('Order not found');

  await this.orderRepository.updateById(orderId, {
    media: {
      ...(order.media ?? {}),
      [body.type]: {
        key: body.key,
        url: body.url,
        uploadedAt: now,
        uploadedBy: 'chef', // or resolved user
      },
    },
    updated: now,
  });
}

}
