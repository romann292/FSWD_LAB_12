import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export interface OrderItemSnapshot {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  categoryLabel: string;
}

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 160, unique: true })
  email!: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash!: string;

  @Column({ name: 'reg_no', type: 'varchar', length: 50, nullable: true })
  regNo?: string | null;

  @Column({ type: 'varchar', length: 10, default: 'ST' })
  avatar!: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  phone?: string | null;

  @Column({ type: 'varchar', length: 30, default: 'customer' })
  role!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => CartItemEntity, (item) => item.user)
  cartItems!: CartItemEntity[];

  @OneToMany(() => OrderEntity, (order) => order.user)
  orders!: OrderEntity[];

  @OneToMany(() => ReviewEntity, (review) => review.user)
  reviews!: ReviewEntity[];

  @OneToMany(() => RefreshSessionEntity, (session) => session.user)
  refreshSessions!: RefreshSessionEntity[];
}

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({ type: 'varchar', length: 80 })
  category!: string;

  @Column({ name: 'category_label', type: 'varchar', length: 80 })
  categoryLabel!: string;

  @Column({ type: 'double precision' })
  price!: number;

  @Column({ name: 'old_price', type: 'double precision', nullable: true })
  oldPrice?: number | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  discount?: string | null;

  @Column({ type: 'double precision', default: 0 })
  rating!: number;

  @Column({ name: 'reviews_count', type: 'int', default: 0 })
  reviewsCount!: number;

  @Column({ type: 'varchar', length: 60, nullable: true })
  badge?: string | null;

  @Column({ name: 'badge_color', type: 'varchar', length: 80, nullable: true })
  badgeColor?: string | null;

  @Column({ type: 'text' })
  image!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  specs!: string[];

  @Column({ name: 'in_stock', type: 'boolean', default: true })
  inStock!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => CartItemEntity, (item) => item.product)
  cartItems!: CartItemEntity[];

  @OneToMany(() => ReviewEntity, (review) => review.product)
  reviews!: ReviewEntity[];
}

@Entity('cart_items')
export class CartItemEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'int' })
  userId!: number;

  @Column({ name: 'product_id', type: 'int' })
  productId!: number;

  @Column({ type: 'int', default: 1 })
  quantity!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => UserEntity, (user) => user.cartItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @ManyToOne(() => ProductEntity, (product) => product.cartItems, {
    onDelete: 'CASCADE',
    eager: true,
  })
  @JoinColumn({ name: 'product_id' })
  product!: ProductEntity;
}

@Entity('orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'order_number', type: 'varchar', length: 40, unique: true })
  orderNumber!: string;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId?: number | null;

  @Column({ name: 'customer_name', type: 'varchar', length: 120 })
  customerName!: string;

  @Column({ name: 'customer_email', type: 'varchar', length: 160 })
  customerEmail!: string;

  @Column({ name: 'customer_phone', type: 'varchar', length: 40 })
  customerPhone!: string;

  @Column({ name: 'shipping_address', type: 'text' })
  shippingAddress!: string;

  @Column({ name: 'payment_method', type: 'varchar', length: 40, default: 'card' })
  paymentMethod!: string;

  @Column({ name: 'payment_status', type: 'varchar', length: 40, default: 'Confirmed' })
  paymentStatus!: string;

  @Column({ name: 'promo_code', type: 'varchar', length: 40, nullable: true })
  promoCode?: string | null;

  @Column({ type: 'double precision' })
  subtotal!: number;

  @Column({ type: 'double precision' })
  tax!: number;

  @Column({ type: 'double precision' })
  shipping!: number;

  @Column({ type: 'double precision', default: 0 })
  discount!: number;

  @Column({ name: 'grand_total', type: 'double precision' })
  grandTotal!: number;

  @Column({ type: 'varchar', length: 40, default: 'Processing' })
  status!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  items!: OrderItemSnapshot[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => UserEntity, (user) => user.orders, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity | null;
}

@Entity('reviews')
export class ReviewEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId?: number | null;

  @Column({ name: 'product_id', type: 'int', nullable: true })
  productId?: number | null;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'int' })
  rating!: number;

  @Column({ type: 'varchar', length: 60 })
  date!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  comment!: string;

  @Column({ type: 'boolean', default: true })
  verified!: boolean;

  @Column({ name: 'avatar_color', type: 'varchar', length: 20, default: '#4f46e5' })
  avatarColor!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => UserEntity, (user) => user.reviews, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity | null;

  @ManyToOne(() => ProductEntity, (product) => product.reviews, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'product_id' })
  product?: ProductEntity | null;
}

@Entity('refresh_sessions')
export class RefreshSessionEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'int' })
  userId!: number;

  @Column({ name: 'token_id', type: 'varchar', length: 64, unique: true })
  tokenId!: string;

  @Column({ name: 'token_hash', type: 'varchar', length: 255 })
  tokenHash!: string;

  @Column({ name: 'expires_at', type: 'timestamp with time zone' })
  expiresAt!: Date;

  @Column({ name: 'revoked_at', type: 'timestamp with time zone', nullable: true })
  revokedAt?: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => UserEntity, (user) => user.refreshSessions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;
}
