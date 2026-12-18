import { Eye, Plus, Star } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  inCartQty: number;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  inCartQty,
  onAddToCart,
  onQuickView,
}: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-media">
        <img src={product.image} alt={product.name} loading="lazy" />
        <div className="product-badges">
          {product.badge ? (
            <span className={`badge ${product.badgeColor || 'badge-indigo'}`}>
              {product.badge}
            </span>
          ) : (
            <span />
          )}
          {product.discount && (
            <span className="badge badge-discount">{product.discount}</span>
          )}
        </div>
      </div>

      <div className="product-body">
        <div className="product-category">{product.categoryLabel}</div>
        <h3 className="product-title">{product.name}</h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-rating">
          <Star size={15} fill="currentColor" />
          <strong>{product.rating.toFixed(1)}</strong>
          <span>({product.reviewsCount} reviews)</span>
        </div>

        <div className="product-footer">
          <div className="price-group">
            <span className="price-now">${product.price.toLocaleString()}</span>
            {product.oldPrice && (
              <span className="price-old">
                ${product.oldPrice.toLocaleString()}
              </span>
            )}
          </div>

          <div className="card-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onQuickView(product)}
              aria-label={`View details for ${product.name}`}
            >
              <Eye size={16} />
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!product.inStock}
              onClick={() => onAddToCart(product)}
            >
              <Plus size={16} />
              {inCartQty > 0 ? `Add (${inCartQty})` : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
