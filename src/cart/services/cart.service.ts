import { Injectable } from '@nestjs/common';
import { CartStatuses } from '../models';
import { PutCartPayload } from '../types';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from '../entities/cart';
import { CartItem } from '../entities/cart-item';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
  ) {}

  async findByUserId(userId: string): Promise<Cart> {
    console.log('service: findByUserId: userId: ', userId);
    return this.cartRepository.findOne({
      where: { user_id: userId, status: CartStatuses.OPEN },
      order: {
        items: {
          created_at: 'ASC',
        },
      },
    });
  }

  async createByUserId(user_id: string): Promise<Cart> {
    const newCart = this.cartRepository.create({
      user_id,
      status: CartStatuses.OPEN,
    });
    return this.cartRepository.save(newCart);
  }

  async findOrCreateByUserId(userId: string): Promise<Cart> {
    let cart = await this.findByUserId(userId);
    if (!cart) {
      cart = await this.createByUserId(userId);
    }
    return cart;
  }

  async updateByUserId(userId: string, payload: PutCartPayload): Promise<Cart> {
    const cart = await this.findOrCreateByUserId(userId);

    const existingItem = cart.items.find(
      (item) => item.product_id === payload.product_id,
    );

    if (existingItem) {
      if (payload.count === 0) {
        await this.cartItemRepository.remove(existingItem);
      } else {
        existingItem.count = payload.count;
        await this.cartItemRepository.save(existingItem);
      }
    } else if (payload.count > 0) {
      const newItem = this.cartItemRepository.create({
        product_id: payload.product_id,
        count: payload.count,
        cart,
      });
      await this.cartItemRepository.save(newItem);
    }

    return this.findOrCreateByUserId(userId);
  }

  async removeByUserId(userId: string): Promise<void> {
    const cart = await this.findByUserId(userId);
    if (cart) {
      await this.cartRepository.remove(cart);
    }
  }
}
