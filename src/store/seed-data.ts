export interface SeedProduct {
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  discount?: string;
  rating: number;
  reviewsCount: number;
  badge?: string;
  badgeColor?: string;
  image: string;
  description: string;
  specs: string[];
  inStock: boolean;
}

export interface SeedReview {
  name: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  avatarColor: string;
}

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: 'Apple MacBook Pro 16" M3 Max',
    category: 'laptops',
    categoryLabel: 'Laptops',
    price: 3499,
    oldPrice: 3999,
    discount: '12% OFF',
    rating: 4.9,
    reviewsCount: 342,
    badge: 'Bestseller',
    badgeColor: 'bg-warning text-dark',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80',
    description:
      'Equipped with the groundbreaking M3 Max chip, 36GB unified memory, and Liquid Retina XDR display with ProMotion 120Hz.',
    specs: [
      'Apple M3 Max 16-Core CPU',
      '40-Core GPU, 36GB RAM',
      '1TB Ultra-Fast SSD',
      '22-hour battery life',
      'Liquid Retina XDR Display',
    ],
    inStock: true,
  },
  {
    name: 'Sony WH-1000XM5 ANC Headphones',
    category: 'audio',
    categoryLabel: 'Audio',
    price: 399,
    oldPrice: 479,
    discount: '17% OFF',
    rating: 4.8,
    reviewsCount: 512,
    badge: 'Top Rated',
    badgeColor: 'bg-primary text-white',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
    description:
      'Industry-leading noise canceling with 8 microphones, Auto NC Optimizer, and crystal-clear hands-free calling with 30-hour battery.',
    specs: [
      'Dual processors ANC',
      '30-hr battery life',
      'Multipoint connection',
      'Hi-Res LDAC Audio',
      'Lightweight ergonomic design',
    ],
    inStock: true,
  },
  {
    name: 'Apple iPhone 16 Pro Max 256GB',
    category: 'smartphones',
    categoryLabel: 'Smartphones',
    price: 1199,
    oldPrice: 1299,
    discount: '8% OFF',
    rating: 4.9,
    reviewsCount: 684,
    badge: 'New Arrival',
    badgeColor: 'bg-success text-white',
    image:
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80',
    description:
      'Forged in grade 5 titanium with the revolutionary A18 Pro chip, 48MP Fusion camera system with 5x Telephoto optical zoom.',
    specs: [
      'A18 Pro Bionic chip',
      '6.9-inch Super Retina XDR',
      '48MP Triple Camera',
      'Action Button & Camera Control',
      'All-day battery life',
    ],
    inStock: true,
  },
  {
    name: 'Apple Watch Ultra 2 Titanium 49mm',
    category: 'wearables',
    categoryLabel: 'Wearables',
    price: 799,
    oldPrice: 899,
    discount: '11% OFF',
    rating: 4.9,
    reviewsCount: 220,
    badge: 'Rugged Pro',
    badgeColor: 'bg-dark text-white',
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
    description:
      'The most rugged and capable Apple Watch ever. Corrosion-resistant titanium case, precision dual-frequency GPS, and up to 36 hours of battery.',
    specs: [
      '49mm Titanium Case',
      '3000 nits display brightness',
      'Precision Dual-frequency GPS',
      'Depth gauge to 40m',
      '100m water resistant',
    ],
    inStock: true,
  },
  {
    name: 'Sony Alpha A7 IV Full-Frame Camera',
    category: 'cameras',
    categoryLabel: 'Cameras',
    price: 2498,
    oldPrice: 2699,
    discount: '7% OFF',
    rating: 4.9,
    reviewsCount: 189,
    badge: 'Creator Choice',
    badgeColor: 'bg-info text-dark',
    image:
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=80',
    description:
      '33MP Full-Frame Exmor R CMOS sensor, 4K 60p video, 10-bit 4:2:2 recording, Real-time Eye AF for humans, animals, and birds.',
    specs: [
      '33MP BSI CMOS Sensor',
      'BIONZ XR processor',
      '4K 60p 10-bit recording',
      '759-pt phase-detect AF',
      '5.5-stop In-body Image Stabilization',
    ],
    inStock: true,
  },
  {
    name: 'Keychron Q1 Pro Wireless Mechanical',
    category: 'peripherals',
    categoryLabel: 'Peripherals',
    price: 199,
    oldPrice: 239,
    discount: '16% OFF',
    rating: 4.7,
    reviewsCount: 145,
    badge: 'Custom Grade',
    badgeColor: 'bg-secondary text-white',
    image:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=80',
    description:
      'Full aluminum CNC body, 75% layout, hot-swappable Keychron K Pro switches, double-gasket design, and QMK/VIA programmable.',
    specs: [
      'CNC Machined Aluminum',
      'Bluetooth 5.1 & Type-C',
      'Hot-swappable switches',
      'RGB South-facing backlight',
      'Compatible with Mac & Windows',
    ],
    inStock: true,
  },
];

export const SEED_REVIEWS: SeedReview[] = [
  {
    name: 'Hamza Tariq',
    rating: 5,
    date: 'September 24, 2026',
    title: 'Unmatched performance & build quality!',
    comment:
      'I purchased the MacBook Pro M3 Max for our Full Stack lab projects and deep learning tasks. The compile times are instantaneous and the battery easily lasts 2 full days of lectures. Delivery was within 24 hours.',
    verified: true,
    avatarColor: '#4f46e5',
  },
  {
    name: 'Ayesha Malik',
    rating: 5,
    date: 'September 20, 2026',
    title: 'Best ANC headphones on the market',
    comment:
      'The Sony WH-1000XM5 blocks out university cafeteria noise completely. The microphone quality on Zoom and Teams presentations is exceptionally clear. Super comfortable for 6+ hours of continuous study.',
    verified: true,
    avatarColor: '#06b6d4',
  },
  {
    name: 'Dr. Farooq Khan',
    rating: 5,
    date: 'September 15, 2026',
    title: 'Exceptional shopping experience & student discount',
    comment:
      'Used the AU2026 promo coupon and received a 15% discount. The checkout process was seamless with multiple payment options and immediate digital invoice generation. Highly recommended for students and faculty.',
    verified: true,
    avatarColor: '#10b981',
  },
  {
    name: 'Zainab Raza',
    rating: 4,
    date: 'September 10, 2026',
    title: 'Keychron mechanical keyboard is pure typing bliss',
    comment:
      'The tactile feedback and wireless multi-device switching between my laptop and iPad make this the best keyboard I have ever owned. Arrived in pristine condition.',
    verified: true,
    avatarColor: '#f59e0b',
  },
];
