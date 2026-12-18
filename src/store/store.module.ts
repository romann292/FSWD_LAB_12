import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CartItemEntity,
  OrderEntity,
  ProductEntity,
  RefreshSessionEntity,
  ReviewEntity,
  UserEntity,
} from '../common/entities';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      ProductEntity,
      CartItemEntity,
      OrderEntity,
      ReviewEntity,
      RefreshSessionEntity,
    ]),
    JwtModule.register({}),
  ],
  controllers: [StoreController],
  providers: [StoreService, JwtAuthGuard, OptionalJwtAuthGuard],
  exports: [StoreService, TypeOrmModule],
})
export class StoreModule {}
