import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { DataSource, Repository } from 'typeorm';
import {
  CartItemEntity,
  OrderEntity,
  OrderItemSnapshot,
  ProductEntity,
  ReviewEntity,
  UserEntity,
} from '../common/entities';
import { CreateProductDto } from '../products/dto/create-product.dto';
import { UpdateProductDto } from '../products/dto/update-product.dto';
import {
  AddToCartDto,
  CreateOrderDto,
  CreateReviewDto,
  UpdateCartItemDto,
} from './dto/store.dto';
import { SEED_PRODUCTS, SEED_REVIEWS, SeedProduct } from './seed-data';

const PROMO_CODES: Record<string, { percent: number; name: string }> = {
  AU2026: { percent: 15, name: 'Air University Student Discount (15% OFF)' },
  NOVA10: { percent: 10, name: 'Welcome Promo (10% OFF)' },
  SALE20: { percent: 20, name: 'Flash Sale Promo (20% OFF)' },
};

export interface CartTotals {
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  grandTotal: number;
  promo: { code: string; percent: number; name: string } | null;
}

@Injectable()
export class StoreService implements OnModuleInit {
  private readonly logger = new Logger(StoreService.name);

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,
    @InjectRepository(CartItemEntity)
    private readonly cartRepo: Repository<CartItemEntity>,
    @InjectRepository(OrderEntity)
    private readonly orderRepo: Repository<OrderEntity>,
    @InjectRepository(ReviewEntity)
    private readonly reviewRepo: Repository<ReviewEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedDemoData();
  }

  private loadInitialProducts(): SeedProduct[] {
    const candidates = [
      join(process.cwd(), 'backend', 'data', 'products.json'),
      join(process.cwd(), '..', 'backend', 'data', 'products.json'),
    ];
    const file = candidates.find((candidate) => existsSync(candidate));
    if (!file) {
      return SEED_PRODUCTS;
    }

    try {
      const parsed = JSON.parse(readFileSync(file, 'utf8')) as SeedProduct[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_PRODUCTS;
    } catch {
      return SEED_PRODUCTS;
    }
  }

  async seedDemoData(): Promise<void> {
    const userCount = await this.userRepo.count();
    let defaultCustomer: UserEntity | null = null;

    if (userCount === 0) {
      const studentHash = await bcrypt.hash('student2026', 10);
      const adminHash = await bcrypt.hash('admin123', 10);

      defaultCustomer = await this.userRepo.save(
        this.userRepo.create({
          name: 'Roman Fatima',
          email: 'roman.fatima@students.au.edu.pk',
          passwordHash: studentHash,
          regNo: '241878',
          avatar: 'RF',
          phone: '+92 300 1234567',
          role: 'customer',
        }),
      );

      await this.userRepo.save(
        this.userRepo.create({
          name: 'NovaStore Admin',
          email: 'admin@novastore.edu.pk',
          passwordHash: adminHash,
          regNo: 'ADMIN',
          avatar: 'NA',
          phone: '+92 300 0000000',
          role: 'admin',
        }),
      );

      this.logger.log('Seeded initial demo accounts into PostgreSQL (users table).');
    } else {
      defaultCustomer = await this.userRepo.findOne({
        where: { email: 'roman.fatima@students.au.edu.pk' },
      });
    }

    const productCount = await this.productRepo.count();
    let seededProducts: ProductEntity[] = [];

    if (productCount === 0) {
      const initialProducts = this.loadInitialProducts();
      for (const item of initialProducts) {
        const entity = this.productRepo.create({
          name: item.name,
          category: item.category,
          categoryLabel: item.categoryLabel || item.category,
          price: Number(item.price),
          oldPrice: item.oldPrice !== undefined ? Number(item.oldPrice) : Number(item.price),
          discount: item.discount ?? null,
          rating: Number(item.rating ?? 0),
          reviewsCount: Number(item.reviewsCount ?? 0),
          badge: item.badge ?? null,
          badgeColor: item.badgeColor ?? null,
          image: item.image,
          description: item.description,
          specs: Array.isArray(item.specs) ? item.specs : [],
          inStock: item.inStock ?? true,
        });
        seededProducts.push(await this.productRepo.save(entity));
      }
      this.logger.log(`Seeded ${seededProducts.length} products into PostgreSQL (products table).`);
    } else {
      seededProducts = await this.productRepo.find({ order: { id: 'ASC' } });
    }

    const reviewCount = await this.reviewRepo.count();
    if (reviewCount === 0) {
      const firstProductId = seededProducts[0]?.id ?? null;
      for (const review of SEED_REVIEWS) {
        await this.reviewRepo.save(
          this.reviewRepo.create({
            userId: defaultCustomer?.id ?? null,
            productId: firstProductId,
            name: review.name,
            rating: review.rating,
            date: review.date,
            title: review.title,
            comment: review.comment,
            verified: review.verified,
            avatarColor: review.avatarColor,
          }),
        );
      }
      this.logger.log(`Seeded ${SEED_REVIEWS.length} reviews into PostgreSQL (reviews table).`);
    }
  }

  async getHealth(): Promise<{
    status: string;
    database: string;
    counts: {
      users: number;
      products: number;
      cartItems: number;
      orders: number;
      reviews: number;
    };
  }> {
    await this.dataSource.query('SELECT 1');
    const [users, products, cartItems, orders, reviews] = await Promise.all([
      this.userRepo.count(),
      this.productRepo.count(),
      this.cartRepo.count(),
      this.orderRepo.count(),
      this.reviewRepo.count(),
    ]);

    return {
      status: 'ok',
      database: 'postgresql',
      counts: { users, products, cartItems, orders, reviews },
    };
  }

  // ---------------- Products ----------------

  async getProducts(category?: string, search?: string): Promise<ProductEntity[]> {
    const query = this.productRepo.createQueryBuilder('product').orderBy('product.id', 'ASC');

    if (category && category.trim()) {
      query.andWhere('LOWER(product.category) = LOWER(:category)', {
        category: category.trim(),
      });
    }

    if (search && search.trim()) {
      const needle = `%${search.trim().toLowerCase()}%`;
      query.andWhere(
        '(LOWER(product.name) LIKE :needle OR LOWER(product.description) LIKE :needle OR LOWER(product.categoryLabel) LIKE :needle)',
        { needle },
      );
    }

    return query.getMany();
  }

  async getProductById(id: number): Promise<ProductEntity> {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async createProduct(dto: CreateProductDto): Promise<ProductEntity> {
    const entity = this.productRepo.create({
      name: dto.name,
      category: dto.category,
      categoryLabel: dto.category,
      price: dto.price,
      oldPrice: dto.oldPrice ?? dto.price,
      discount: dto.discount ?? null,
      rating: dto.rating ?? 0,
      reviewsCount: dto.reviewsCount ?? 0,
      badge: dto.badge ?? null,
      badgeColor: dto.badgeColor ?? null,
      image: dto.image ?? 'https://placehold.co/700x500/1e293b/ffffff?text=NovaStore',
      description: dto.description,
      specs: dto.specs ?? [],
      inStock: dto.inStock ?? true,
    });
    return this.productRepo.save(entity);
  }

  async updateProduct(id: number, dto: UpdateProductDto): Promise<ProductEntity> {
    const product = await this.getProductById(id);
    Object.assign(product, dto);
    if (dto.category) {
      product.categoryLabel = dto.category;
    }
    return this.productRepo.save(product);
  }

  async removeProduct(id: number): Promise<void> {
    const product = await this.getProductById(id);
    await this.productRepo.remove(product);
  }

  // ---------------- Cart ----------------

  calculateTotals(
    items: Array<{ price: number; quantity: number }>,
    promoCode?: string,
  ): CartTotals {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Number((subtotal * 0.05).toFixed(2));
    const shipping = subtotal > 99 || subtotal === 0 ? 0 : 15;

    let appliedPromo: { code: string; percent: number; name: string } | null = null;
    let discount = 0;

    if (promoCode && promoCode.trim()) {
      const code = promoCode.trim().toUpperCase();
      const promo = PROMO_CODES[code];
      if (!promo) {
        throw new BadRequestException("Invalid promo code. Try 'AU2026', 'NOVA10', or 'SALE20'.");
      }
      appliedPromo = { code, ...promo };
      discount = Number(((subtotal * promo.percent) / 100).toFixed(2));
    }

    const grandTotal = Number(Math.max(0, subtotal + tax + shipping - discount).toFixed(2));
    return {
      subtotal: Number(subtotal.toFixed(2)),
      tax,
      shipping,
      discount,
      grandTotal,
      promo: appliedPromo,
    };
  }

  async getCart(userId: number, promoCode?: string) {
    const cartItems = await this.cartRepo.find({
      where: { userId },
      relations: { product: true },
      order: { id: 'ASC' },
    });

    const formatted = cartItems.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      price: item.product.price,
      image: item.product.image,
      categoryLabel: item.product.categoryLabel,
      quantity: item.quantity,
      lineTotal: Number((item.product.price * item.quantity).toFixed(2)),
    }));

    const totals = this.calculateTotals(formatted, promoCode);
    const itemCount = formatted.reduce((sum, item) => sum + item.quantity, 0);

    return {
      items: formatted,
      itemCount,
      totals,
    };
  }

  async addToCart(userId: number, dto: AddToCartDto) {
    const product = await this.getProductById(dto.productId);
    const qty = dto.quantity ?? 1;

    let existing = await this.cartRepo.findOne({
      where: { userId, productId: product.id },
    });

    if (existing) {
      existing.quantity += qty;
      existing = await this.cartRepo.save(existing);
    } else {
      existing = await this.cartRepo.save(
        this.cartRepo.create({
          userId,
          productId: product.id,
          quantity: qty,
        }),
      );
    }

    return this.getCart(userId);
  }

  async updateCartItem(userId: number, productId: number, dto: UpdateCartItemDto) {
    const existing = await this.cartRepo.findOne({
      where: { userId, productId },
    });
    if (!existing) {
      throw new NotFoundException(`Product #${productId} is not in your cart`);
    }

    if (dto.quantity <= 0) {
      await this.cartRepo.remove(existing);
    } else {
      existing.quantity = dto.quantity;
      await this.cartRepo.save(existing);
    }

    return this.getCart(userId);
  }

  async removeFromCart(userId: number, productId: number) {
    const existing = await this.cartRepo.findOne({
      where: { userId, productId },
    });
    if (!existing) {
      throw new NotFoundException(`Product #${productId} is not in your cart`);
    }
    await this.cartRepo.remove(existing);
    return this.getCart(userId);
  }

  async clearCart(userId: number): Promise<{ cleared: boolean }> {
    await this.cartRepo.delete({ userId });
    return { cleared: true };
  }

  // ---------------- Orders ----------------

  async createOrder(userId: number, dto: CreateOrderDto): Promise<OrderEntity> {
    const cartItems = await this.cartRepo.find({
      where: { userId },
      relations: { product: true },
      order: { id: 'ASC' },
    });

    if (cartItems.length === 0) {
      throw new BadRequestException('Cannot place order with an empty cart.');
    }

    const snapshots: OrderItemSnapshot[] = cartItems.map((item) => ({
      productId: item.productId,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.image,
      categoryLabel: item.product.categoryLabel,
    }));

    const totals = this.calculateTotals(snapshots, dto.promoCode);
    const orderNumber = `EV-${Math.floor(100000 + Math.random() * 900000)}`;
    const shippingAddress = `${dto.address.trim()}, ${dto.city?.trim() || 'Islamabad'}`;

    const order = await this.orderRepo.save(
      this.orderRepo.create({
        orderNumber,
        userId,
        customerName: dto.fullName.trim(),
        customerEmail: dto.email.trim().toLowerCase(),
        customerPhone: dto.phone.trim(),
        shippingAddress,
        paymentMethod: dto.paymentMethod?.trim() || 'card',
        paymentStatus: 'Confirmed',
        promoCode: totals.promo?.code ?? null,
        subtotal: totals.subtotal,
        tax: totals.tax,
        shipping: totals.shipping,
        discount: totals.discount,
        grandTotal: totals.grandTotal,
        status: 'Processing',
        items: snapshots,
      }),
    );

    await this.cartRepo.delete({ userId });
    return order;
  }

  async getOrdersForUser(userId: number): Promise<OrderEntity[]> {
    return this.orderRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getOrderByNumber(orderNumber: string, userId: number): Promise<OrderEntity> {
    const order = await this.orderRepo.findOne({
      where: { orderNumber, userId },
    });
    if (!order) {
      throw new NotFoundException(`Order ${orderNumber} not found`);
    }
    return order;
  }

  // ---------------- Reviews ----------------

  async getReviews(productId?: number) {
    const where = productId ? { productId } : {};
    const reviews = await this.reviewRepo.find({
      where,
      order: { id: 'DESC' },
    });

    const averageRating =
      reviews.length === 0
        ? 0
        : Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1));

    return {
      averageRating,
      count: reviews.length,
      reviews,
    };
  }

  async addReview(dto: CreateReviewDto, user?: { sub: number; name?: string }): Promise<ReviewEntity> {
    if (dto.productId) {
      await this.getProductById(dto.productId);
    }

    let authorName = dto.name?.trim() || user?.name || 'Roman Fatima';
    if (!dto.name && user?.sub) {
      const dbUser = await this.userRepo.findOne({ where: { id: user.sub } });
      if (dbUser) authorName = dbUser.name;
    }

    const palette = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
    const avatarColor = palette[Math.floor(Math.random() * palette.length)];
    const formattedDate = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    return this.reviewRepo.save(
      this.reviewRepo.create({
        userId: user?.sub ?? null,
        productId: dto.productId ?? null,
        name: authorName,
        rating: dto.rating,
        date: formattedDate,
        title: dto.title.trim(),
        comment: dto.comment.trim(),
        verified: true,
        avatarColor,
      }),
    );
  }
}
