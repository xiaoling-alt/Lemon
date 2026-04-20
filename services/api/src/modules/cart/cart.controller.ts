import {
  Controller, Get, Post, Patch, Delete, Body, Param,
  ParseIntPipe, UseGuards, Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CartService } from './cart.service';

@Controller('cart')
@UseGuards(AuthGuard('jwt'))
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  async findAll(@Request() req) {
    return this.cartService.findAll(req.user.userId);
  }

  @Post()
  async add(@Request() req, @Body() dto: any) {
    return this.cartService.add(req.user.userId, dto);
  }

  @Post('bundle')
  async addBundle(@Request() req, @Body() dto: any) {
    return this.cartService.addBundle(req.user.userId, dto);
  }

  @Patch(':id')
  async update(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: any,
  ) {
    return this.cartService.updateQuantity(req.user.userId, id, dto.quantity);
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.cartService.remove(req.user.userId, id);
  }

  @Delete()
  async clear(@Request() req) {
    await this.cartService.clear(req.user.userId);
    return { success: true };
  }
}
