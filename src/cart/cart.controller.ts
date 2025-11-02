import {
  Controller,
  Get,
  Delete,
  Put,
  Body,
  Req,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { getUserIdFromRequest } from '../shared';
import { CartService } from './services';
import { PutCartPayload } from './types';
// import { Cart } from './entities/cart';
import { CartItem } from './entities/cart-item';

@Controller('api/profile/cart')
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  async findUserCart(@Req() req): Promise<CartItem[]> {
    console.log('controller: findUserCart: req: ', req);
    const cart = await this.cartService.findOrCreateByUserId(
      getUserIdFromRequest(req),
    );

    return cart.items;
  }

  @Put()
  async updateUserCart(
    @Req() req,
    @Body() body: PutCartPayload,
  ): Promise<CartItem[]> {
    const cart = await this.cartService.updateByUserId(
      getUserIdFromRequest(req),
      body,
    );

    return cart.items;
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  clearUserCart(@Req() req) {
    this.cartService.removeByUserId(getUserIdFromRequest(req));
  }
}
