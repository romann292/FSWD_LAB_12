import { Module } from '@nestjs/common';
import { StoreModule } from '../store/store.module';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  imports: [StoreModule],
  providers: [ProductService],
  controllers: [ProductController],
})
export class ProductModule {}
