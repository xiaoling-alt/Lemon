import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { CartService } from '../cart/cart.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,
    private cartService: CartService,
    private analyticsService: AnalyticsService,
    private realtime: RealtimeGateway,
  ) {}

  async create(userId: number, dto: any) {
    let cartItems = await this.cartService.findAll(userId);
    if (!cartItems.length) {
      throw new NotFoundException('购物车为空');
    }

    const rawIds = dto?.cart_item_ids;
    if (Array.isArray(rawIds) && rawIds.length > 0) {
      const idSet = new Set(
        rawIds.map((x: unknown) => Number(x)).filter((x) => !Number.isNaN(x)),
      );
      cartItems = cartItems.filter((c) => idSet.has(Number(c.id)));
      if (!cartItems.length) {
        throw new BadRequestException('所选购物车项无效');
      }
    }

    const lineUnit = (item: (typeof cartItems)[0]) => {
      const useList = item.price_mode === 'list';
      const p = Number(item.sku.price);
      const s = Number(item.sku.sale_price);
      const u = useList ? p : s;
      return Number.isFinite(u) ? u : 0;
    };

    const totalAmount = cartItems.reduce((sum, item) => {
      return sum + lineUnit(item) * item.quantity;
    }, 0);

    const orderNo = `LP${Date.now()}${uuidv4().slice(0, 8).toUpperCase()}`;

    const remarkRaw = dto?.remark != null ? String(dto.remark).trim() : '';
    const remark = remarkRaw ? remarkRaw.slice(0, 500) : null;

    const order = this.orderRepo.create({
      order_no: orderNo,
      user_id: userId,
      address_id: dto.address_id,
      total_amount: totalAmount,
      pay_amount: totalAmount,
      status: 1,
      remark,
    });
    await this.orderRepo.save(order);

    const orderItems = cartItems.map((item) => {
      const unit = lineUnit(item);
      return this.orderItemRepo.create({
        order_id: order.id,
        sku_id: item.sku_id,
        product_name: item.sku.product.name,
        sku_name: item.sku.name,
        cover_image: item.sku.product.cover_image,
        price: unit,
        quantity: item.quantity,
        subtotal: unit * item.quantity,
      });
    });
    await this.orderItemRepo.save(orderItems);

    if (Array.isArray(rawIds) && rawIds.length > 0) {
      await this.cartService.removeByIds(
        userId,
        cartItems.map((c) => Number(c.id)),
      );
    } else {
      await this.cartService.clear(userId);
    }

    const result = await this.findOne(order.id, userId);
    this.realtime.emitToUser(userId, { type: 'orders.updated', ts: Date.now() });
    this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
    return result;
  }

  async findAll(userId: number, page = 1, pageSize = 10, status?: number) {
    const where: { user_id: number; status?: number } = { user_id: userId };
    if (status !== undefined && !Number.isNaN(status)) {
      where.status = status;
    }
    const [orders, total] = await this.orderRepo.findAndCount({
      where,
      relations: ['items', 'address'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { list: orders, total, page, pageSize };
  }

  async findOne(orderId: number, userId: number) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, user_id: userId },
      relations: ['items', 'items.sku', 'address'],
    });
    if (!order) throw new NotFoundException('订单不存在');
    return order;
  }

  async findByOrderNo(orderNo: string, userId: number) {
    const order = await this.orderRepo.findOne({
      where: { order_no: orderNo, user_id: userId },
      relations: ['items', 'address'],
    });
    if (!order) throw new NotFoundException('订单不存在');
    return order;
  }

  async mockPay(orderNo: string, userId: number, opts?: { demoFail?: boolean; delayMs?: number }) {
    const delayRaw = opts?.delayMs != null ? Number(opts.delayMs) : 0;
    const delayMs = Number.isFinite(delayRaw) ? Math.min(Math.max(0, delayRaw), 15000) : 0;
    if (delayMs > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
    const order = await this.findByOrderNo(orderNo, userId);
    if (opts?.demoFail) {
      throw new BadRequestException('模拟支付失败：银行返回余额不足（演示）');
    }
    order.status = 2;
    order.payment_time = new Date();
    order.payment_method = 'mock';
    order.pay_transaction_id = `MOCK_${Date.now()}`;
    const saved = await this.orderRepo.save(order);
    this.realtime.emitToUser(userId, { type: 'orders.updated', ts: Date.now() });
    return saved;
  }

  async cancel(orderId: number, userId: number) {
    const order = await this.findOne(orderId, userId);
    if (order.status !== 1) {
      throw new BadRequestException('只有待支付的订单可以取消');
    }
    order.status = 5;
    const saved = await this.orderRepo.save(order);
    this.realtime.emitToUser(userId, { type: 'orders.updated', ts: Date.now() });
    return saved;
  }

  async adminFindAll(page = 1, pageSize = 20, status?: number) {
    const where: { status?: number } = {};
    if (status !== undefined && !Number.isNaN(status)) {
      where.status = status;
    }
    const [orders, total] = await this.orderRepo.findAndCount({
      where,
      relations: ['items', 'address'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { list: orders, total, page, pageSize };
  }

  async adminFindOne(orderId: number) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['items', 'items.sku', 'address'],
    });
    if (!order) throw new NotFoundException('订单不存在');
    return order;
  }

  async adminUpdateStatus(orderId: number, status: number) {
    const order = await this.adminFindOne(orderId);
    order.status = status;
    return this.orderRepo.save(order);
  }

  async adminShip(orderId: number, dto: { logistics_company?: string; logistics_no?: string }) {
    const order = await this.adminFindOne(orderId);
    if (order.status !== 2) {
      throw new BadRequestException('仅已支付订单可发货');
    }
    const company = dto?.logistics_company != null ? String(dto.logistics_company).trim() : '';
    const no = dto?.logistics_no != null ? String(dto.logistics_no).trim() : '';
    if (!company || !no) {
      throw new BadRequestException('请填写物流公司和物流单号');
    }
    order.logistics_company = company.slice(0, 50);
    order.logistics_no = no.slice(0, 50);
    order.status = 3;
    return this.orderRepo.save(order);
  }

  async adminDashboardStats() {
    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(now);
    dayEnd.setHours(23, 59, 59, 999);

    const todayOrders = await this.orderRepo
      .createQueryBuilder('o')
      .where('o.created_at >= :start AND o.created_at <= :end', { start: dayStart, end: dayEnd })
      .getCount();

    const paidRows = await this.orderRepo
      .createQueryBuilder('o')
      .select('COALESCE(SUM(o.pay_amount), 0)', 'sum')
      .where('o.status IN (:...statuses)', { statuses: [2, 3] })
      .andWhere('o.created_at >= :start AND o.created_at <= :end', { start: dayStart, end: dayEnd })
      .getRawOne<{ sum: string }>();

    const todayVisitors = await this.analyticsService.todayUv().catch(() => 0);

    return {
      todayOrders,
      todaySales: Number(paidRows?.sum ?? 0),
      todayVisitors,
    };
  }
}
