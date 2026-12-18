import { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  cartQuantities: Record<number, number>;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  cartQuantities,
  onAddToCart,
  onQuickView,
  onResetFilters,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="empty-state" style={{ marginBottom: 48 }}>
        <h3>No matching products found</h3>
        <p>Try clearing your search query or selecting another category.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onResetFilters}
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <section className="product-grid" aria-label="Products">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          inCartQty={cartQuantities[product.id] || 0}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
        />
      ))}
    </section>
  );
}
