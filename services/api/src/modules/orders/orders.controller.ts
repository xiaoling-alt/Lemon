import {
  Controller, Get, Post, Patch, Body, Param, BadRequestException,
  ParseIntPipe, Query, UseGuards, Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OrdersService } from './orders.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('orders')
@UseGuards(AuthGuard('jwt'))
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  async create(@Request() req, @Body() dto: any) {
    return this.ordersService.create(req.user.userId, dto);
  }

  @Get()
  async findAll(
    @Request() req,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    const statusNum =
      status !== undefined && status !== '' ? parseInt(status, 10) : undefined;
    return this.ordersService.findAll(
      req.user.userId,
      page ? parseInt(page, 10) || 1 : 1,
      pageSize ? parseInt(pageSize, 10) || 10 : 10,
      statusNum !== undefined && !Number.isNaN(statusNum) ? statusNum : undefined,
    );
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('admin', 'operator')
  async adminFindAll(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    const statusNum =
      status !== undefined && status !== '' ? parseInt(status, 10) : undefined;
    return this.ordersService.adminFindAll(
      page ? parseInt(page, 10) || 1 : 1,
      pageSize ? parseInt(pageSize, 10) || 20 : 20,
      statusNum !== undefined && !Number.isNaN(statusNum) ? statusNum : undefined,
    );
  }

  @Get('admin/stats')
  @UseGuards(RolesGuard)
  @Roles('admin', 'operator')
  async adminStats() {
    return this.ordersService.adminDashboardStats();
  }

  @Get('admin/:id')
  @UseGuards(RolesGuard)
  @Roles('admin', 'operator')
  async adminFindOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.adminFindOne(id);
  }

  @Patch('admin/:id/status')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async adminUpdateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    const status = Number(dto?.status);
    if (!Number.isFinite(status)) {
      throw new BadRequestException('status 参数错误');
    }
    return this.ordersService.adminUpdateStatus(id, status);
  }

  @Patch('admin/:id/ship')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async adminShip(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.ordersService.adminShip(id, dto || {});
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.ordersService.findOne(id, req.user.userId);
  }

  @Post(':id/pay')
  async pay(@Request() req, @Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    const order = await this.ordersService.findOne(id, req.user.userId);
    const demoFail = dto?.demo_fail === true || dto?.demo_fail === 'true';
    const delayMs = dto?.delay_ms != null ? Number(dto.delay_ms) : 0;
    return this.ordersService.mockPay(order.order_no, req.user.userId, {
      demoFail,
      delayMs: Number.isFinite(delayMs) ? delayMs : 0,
    });
  }

  @Patch(':id/cancel')
  async cancel(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.ordersService.cancel(id, req.user.userId);
  }
}
