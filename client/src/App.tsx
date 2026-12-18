import { useEffect, useMemo, useRef, useState } from 'react';
import { tokenStorage } from './api/axiosClient';
import { CartResponse, cartItemToProduct, storeApi } from './api/storeApi';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CategoryFilter, CategoryOption } from './components/CategoryFilter';
import { CheckoutModal } from './components/CheckoutModal';
import { HeroBanner } from './components/HeroBanner';
import { Navbar } from './components/Navbar';
import { OrdersModal } from './components/OrdersModal';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { ReviewsSection } from './components/ReviewsSection';
import {
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
  PROMO_CODES,
} from './data/fallbackData';
import {
  CartItem,
  CartTotals,
  Order,
  Product,
  Review,
  SortOption,
  User,
} from './types';

function computeTotals(items: CartItem[], promoCode: string): CartTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const promo = promoCode ? PROMO_CODES[promoCode] || null : null;
  const discount = promo ? Number(((subtotal * promo.percent) / 100).toFixed(2)) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const shipping = subtotal === 0 || subtotal >= 500 ? 0 : 15;
  const grandTotal = Number((discountedSubtotal + tax + shipping).toFixed(2));

  return {
    subtotal,
    tax,
    shipping,
    discount,
    grandTotal,
    promo,
  };
}

export function App() {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>(FALLBACK_REVIEWS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState<boolean>(false);

  const [token, setToken] = useState<string | null>(() =>
    tokenStorage.getAccessToken(),
  );
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [apiOnline, setApiOnline] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
  };

  // Latest cart / products for async Axios callbacks
  const cartRef = useRef<CartItem[]>(cart);
  const productsRef = useRef<Product[]>(products);
  // Guest cart is merged into the server cart only once per sign-in
  const guestCartMergedRef = useRef<boolean>(false);
  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  // Keep React state in sync when the Axios interceptor refreshes or clears tokens
  useEffect(
    () =>
      tokenStorage.subscribe((nextToken) => {
        setToken(nextToken);
        if (!nextToken) setUser(null);
      }),
    [],
  );

  // Replace local cart with the authoritative cart returned by the backend
  const applyServerCart = (remote: CartResponse | null | undefined) => {
    if (!remote || !Array.isArray(remote.items)) return;
    setCart(
      remote.items.map((item) => ({
        product: cartItemToProduct(item, productsRef.current),
        quantity: item.quantity,
      })),
    );
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Initial load from NestJS backend if available, otherwise keep fallback state
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const healthy = await storeApi.checkHealth();
      if (!active) return;
      setApiOnline(healthy);

      if (!healthy) return;

      try {
        const [apiProducts, apiReviews] = await Promise.all([
          storeApi.getProducts(),
          storeApi.getReviews(),
        ]);
        if (!active) return;
        if (apiProducts.length > 0) setProducts(apiProducts);
        if (apiReviews.length > 0) setReviews(apiReviews);
      } catch {
        // Keep fallback data if endpoint fails
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Sync user profile, cart, and orders when authenticated with API
  useEffect(() => {
    if (!token || !apiOnline) return;
    let active = true;

    async function syncAuthData(authToken: string) {
      try {
        const profile = await storeApi.getProfile(authToken);
        if (!active) return;
        setUser(profile);

        // Items added before signing in are saved to the user's PostgreSQL cart
        if (!guestCartMergedRef.current) {
          guestCartMergedRef.current = true;
          for (const item of cartRef.current) {
            await storeApi.addToCart(authToken, item.product.id, item.quantity);
          }
        }

        const [remoteCart, remoteOrders] = await Promise.all([
          storeApi.getCart(authToken),
          storeApi.getOrders(authToken),
        ]);
        if (!active) return;
        applyServerCart(remoteCart);
        setOrders(remoteOrders);
      } catch (err) {
        if (!active) return;
        const status = (err as { status?: number }).status;
        if (status === 401) {
          tokenStorage.clear();
          showToast('Session expired. Please sign in again.');
        }
      }
    }

    syncAuthData(token);
    return () => {
      active = false;
    };
  }, [token, apiOnline]);

  const categories = useMemo<CategoryOption[]>(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      if (!map.has(p.category)) {
        map.set(p.category, p.categoryLabel || p.category);
      }
    });
    return [
      { id: 'all', label: 'All Products' },
      ...Array.from(map.entries()).map(([id, label]) => ({ id, label })),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat =
        selectedCategory === 'all' || p.category === selectedCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const cartQuantities = useMemo(() => {
    const map: Record<number, number> = {};
    cart.forEach((item) => {
      map[item.product.id] = item.quantity;
    });
    return map;
  }, [cart]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartTotals = useMemo(
    () => computeTotals(cart, promoCode),
    [cart, promoCode],
  );

  const handleAddToCart = async (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`Added ${product.name} to cart`);

    if (apiOnline && token) {
      try {
        applyServerCart(await storeApi.addToCart(token, product.id, quantity));
      } catch (err) {
        showToast((err as Error).message);
      }
    }
  };

  const handleUpdateCartQty = async (productId: number, quantity: number) => {
    if (quantity <= 0) {
      await handleRemoveCartItem(productId);
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    );

    if (apiOnline && token) {
      try {
        applyServerCart(await storeApi.updateCartItem(token, productId, quantity));
      } catch (err) {
        showToast((err as Error).message);
      }
    }
  };

  const handleRemoveCartItem = async (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));

    if (apiOnline && token) {
      try {
        applyServerCart(await storeApi.removeCartItem(token, productId));
      } catch (err) {
        showToast((err as Error).message);
      }
    }
  };

  const handleClearCart = async () => {
    setCart([]);
    setPromoCode('');
    showToast('Cart cleared');

    if (apiOnline && token) {
      try {
        await storeApi.clearCart(token);
      } catch (err) {
        showToast((err as Error).message);
      }
    }
  };

  const handleApplyPromo = (code: string): boolean => {
    if (!PROMO_CODES[code]) return false;
    setPromoCode(code);
    showToast(`Promo ${code} applied!`);
    return true;
  };

  const handleLogin = async (email: string, password: string) => {
    if (!apiOnline) {
      const demoUser: User = {
        id: 1,
        name: email.split('@')[0] || 'Student',
        email,
        role: 'customer',
      };
      setUser(demoUser);
      showToast(`Signed in as ${demoUser.name} (local session)`);
      return;
    }

    const res = await storeApi.login(email, password);
    tokenStorage.setTokens(res.accessToken, res.refreshToken);
    setUser(res.user);
    showToast(`Welcome back, ${res.user.name}!`);
  };

  const handleSignup = async (name: string, email: string, password: string) => {
    if (!apiOnline) {
      const demoUser: User = {
        id: Date.now(),
        name,
        email,
        role: 'customer',
      };
      setUser(demoUser);
      showToast(`Account created for ${name} (local session)`);
      return;
    }

    const res = await storeApi.signup({ name, email, password });
    tokenStorage.setTokens(res.accessToken, res.refreshToken);
    setUser(res.user);
    showToast(`Welcome to NovaStore, ${res.user.name}!`);
  };

  const handleLogout = async () => {
    if (apiOnline && token) {
      try {
        // Revokes the refresh session in PostgreSQL
        await storeApi.logout(token, tokenStorage.getRefreshToken());
      } catch {
        // Sign out locally even if the server call fails
      }
    }
    tokenStorage.clear();
    guestCartMergedRef.current = false;
    setUser(null);
    setCart([]);
    setOrders([]);
    showToast('Signed out');
  };

  const handlePlaceOrder = async (formData: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    paymentMethod: string;
  }): Promise<Order> => {
    if (apiOnline && token) {
      const created = await storeApi.createOrder(token, {
        ...formData,
        promoCode: promoCode || undefined,
      });
      setOrders((prev) => [created, ...prev]);
      setCart([]);
      setPromoCode('');
      return created;
    }

    const localOrder: Order = {
      orderNumber: `NS-${Math.floor(100000 + Math.random() * 900000)}`,
      ...formData,
      status: 'Confirmed',
      items: cart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        lineTotal: item.product.price * item.quantity,
        image: item.product.image,
      })),
      totals: cartTotals,
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [localOrder, ...prev]);
    setCart([]);
    setPromoCode('');
    return localOrder;
  };

  const handleAddReview = async (dto: {
    name: string;
    rating: number;
    title: string;
    comment: string;
  }) => {
    if (apiOnline) {
      const created = await storeApi.createReview(dto, token);
      setReviews((prev) => [created, ...prev]);
      showToast('Review published!');
      return;
    }

    const localReview: Review = {
      id: Date.now(),
      name: dto.name,
      rating: dto.rating,
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      title: dto.title,
      comment: dto.comment,
      verified: true,
      avatarColor: '#6366f1',
    };
    setReviews((prev) => [localReview, ...prev]);
    showToast('Review added!');
  };

  return (
    <>
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenOrders={() => setIsOrdersOpen(true)}
        apiOnline={apiOnline}
      />

      <main className="container">
        <HeroBanner
          totalProducts={products.length}
          onSelectPromo={(code) => {
            handleApplyPromo(code);
            setIsCartOpen(true);
          }}
        />

        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          resultCount={filteredProducts.length}
        />

        <ProductGrid
          products={filteredProducts}
          cartQuantities={cartQuantities}
          onAddToCart={(product) => handleAddToCart(product, 1)}
          onQuickView={setSelectedProduct}
          onResetFilters={() => {
            setSelectedCategory('all');
            setSearchQuery('');
            setSortBy('featured');
          }}
        />

        <ReviewsSection
          reviews={reviews}
          user={user}
          onAddReview={handleAddReview}
        />
      </main>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        totals={cartTotals}
        promoInput={promoCode}
        onApplyPromo={handleApplyPromo}
        onClearPromo={() => setPromoCode('')}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {isCheckoutOpen && (
        <CheckoutModal
          onClose={() => setIsCheckoutOpen(false)}
          totals={cartTotals}
          user={user}
          onPlaceOrder={handlePlaceOrder}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onLogin={handleLogin}
          onSignup={handleSignup}
        />
      )}

      {isOrdersOpen && (
        <OrdersModal orders={orders} onClose={() => setIsOrdersOpen(false)} />
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

export default App;
