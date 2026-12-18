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
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductService } from './product.service';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  async getAll(
    @Res() res: Response,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    const products = await this.productService.getAll(category, search);
    return res
      .status(HttpStatus.OK)
      .json({ success: true, count: products.length, data: products });
  }

  @Get(':id')
  async getById(@Res() res: Response, @Param('id', ParseIntPipe) id: number) {
    const product = await this.productService.getById(id);
    return res.status(HttpStatus.OK).json({ success: true, data: product });
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Res() res: Response, @Body() dto: CreateProductDto) {
    const product = await this.productService.create(dto);
    return res.status(HttpStatus.CREATED).json({ success: true, data: product });
  }

  @Patch(':id')
  @UseGuards(ApiKeyGuard)
  async update(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    const product = await this.productService.update(id, dto);
    return res.status(HttpStatus.OK).json({ success: true, data: product });
  }

  @Delete(':id')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.productService.remove(id);
    res.status(HttpStatus.NO_CONTENT).send();
  }
}
