import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  AddToCartDto,
  CreateOrderDto,
  CreateReviewDto,
  UpdateCartItemDto,
} from './dto/store.dto';
import { StoreService } from './store.service';

interface AuthenticatedRequest extends Request {
  user?: {
    sub: number;
    email: string;
    role: string;
    name?: string;
  };
}

@Controller()
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('health')
  async health() {
    return this.storeService.getHealth();
  }

  @Get('store/cart')
  @UseGuards(JwtAuthGuard)
  async getCart(
    @Req() req: AuthenticatedRequest,
    @Query('promo') promoCode?: string,
  ) {
    return this.storeService.getCart(req.user!.sub, promoCode);
  }

  @Post('store/cart/items')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async addToCart(
    @Req() req: AuthenticatedRequest,
    @Body() dto: AddToCartDto,
  ) {
    return this.storeService.addToCart(req.user!.sub, dto);
  }

  @Patch('store/cart/items/:productId')
  @UseGuards(JwtAuthGuard)
  async updateCartItem(
    @Req() req: AuthenticatedRequest,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.storeService.updateCartItem(req.user!.sub, productId, dto);
  }

  @Delete('store/cart/items/:productId')
  @UseGuards(JwtAuthGuard)
  async removeCartItem(
    @Req() req: AuthenticatedRequest,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.storeService.removeFromCart(req.user!.sub, productId);
  }

  @Delete('store/cart')
  @UseGuards(JwtAuthGuard)
  async clearCart(@Req() req: AuthenticatedRequest) {
    return this.storeService.clearCart(req.user!.sub);
  }

  @Post('store/orders')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createOrder(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateOrderDto,
  ) {
    return this.storeService.createOrder(req.user!.sub, dto);
  }

  @Get('store/orders')
  @UseGuards(JwtAuthGuard)
  async getMyOrders(@Req() req: AuthenticatedRequest) {
    return this.storeService.getOrdersForUser(req.user!.sub);
  }

  @Get('store/orders/:orderNumber')
  @UseGuards(JwtAuthGuard)
  async getOrderByNumber(
    @Req() req: AuthenticatedRequest,
    @Param('orderNumber') orderNumber: string,
  ) {
    return this.storeService.getOrderByNumber(orderNumber, req.user!.sub);
  }

  @Get('store/reviews')
  async getReviews(@Query('productId') productId?: string) {
    const parsedId = productId ? Number(productId) : undefined;
    return this.storeService.getReviews(
      parsedId && !Number.isNaN(parsedId) ? parsedId : undefined,
    );
  }

  @Post('store/reviews')
  @UseGuards(OptionalJwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async addReview(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateReviewDto,
  ) {
    return this.storeService.addReview(dto, req.user);
  }
}
