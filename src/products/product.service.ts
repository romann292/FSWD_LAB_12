import { Injectable } from '@nestjs/common';
import { ProductEntity } from '../common/entities';
import { StoreService } from '../store/store.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(private readonly storeService: StoreService) {}

  getAll(category?: string, search?: string): Promise<ProductEntity[]> {
    return this.storeService.getProducts(category, search);
  }

  getById(id: number): Promise<ProductEntity> {
    return this.storeService.getProductById(id);
  }

  create(dto: CreateProductDto): Promise<ProductEntity> {
    return this.storeService.createProduct(dto);
  }

  update(id: number, dto: UpdateProductDto): Promise<ProductEntity> {
    return this.storeService.updateProduct(id, dto);
  }

  remove(id: number): Promise<void> {
    return this.storeService.removeProduct(id);
  }
}
