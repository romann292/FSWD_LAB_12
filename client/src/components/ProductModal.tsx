import { useState } from 'react';
import { Check, Minus, Plus, Star, X } from 'lucide-react';
import { Product } from '../types';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product.name}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close product modal"
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 20,
          }}
        >
          <img
            src={product.image}
            alt={product.name}
            style={{
              width: '100%',
              height: 240,
              objectFit: 'cover',
              borderRadius: 12,
            }}
          />

          <div>
            <div className="product-category">{product.categoryLabel}</div>
            <div className="product-rating">
              <Star size={15} fill="currentColor" />
              <strong>{product.rating.toFixed(1)}</strong>
              <span>({product.reviewsCount} reviews)</span>
            </div>

            <div className="price-group" style={{ marginBottom: 12 }}>
              <span className="price-now">
                ${product.price.toLocaleString()}
              </span>
              {product.oldPrice && (
                <span className="price-old">
                  ${product.oldPrice.toLocaleString()}
                </span>
              )}
              {product.discount && (
                <span className="badge badge-discount">{product.discount}</span>
              )}
            </div>

            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              {product.description}
            </p>

            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: '14px 0',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {product.specs.map((spec) => (
                <li
                  key={spec}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.86rem',
                  }}
                >
                  <Check size={14} color="var(--success)" />
                  {spec}
                </li>
              ))}
            </ul>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginTop: 18,
              }}
            >
              <div className="qty-controls" style={{ marginTop: 0 }}>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 700 }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={!product.inStock}
                onClick={handleAdd}
              >
                Add {quantity} to Cart — $
                {(product.price * quantity).toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
