import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { CartItem, CartTotals } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  totals: CartTotals;
  promoInput: string;
  onApplyPromo: (code: string) => boolean;
  onClearPromo: () => void;
  onUpdateQty: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  totals,
  promoInput,
  onApplyPromo,
  onClearPromo,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: CartDrawerProps) {
  const [code, setCode] = useState(promoInput);
  const [promoError, setPromoError] = useState('');

  if (!isOpen) return null;

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onApplyPromo(code.trim().toUpperCase());
    if (!ok) {
      setPromoError('Invalid promo code. Try AU2026, NOVA10, or SALE20.');
    } else {
      setPromoError('');
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 8 }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={20} />
            Your Cart ({items.reduce((sum, i) => sum + i.quantity, 0)})
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 24 }}>
            <p>Your shopping cart is empty.</p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Browse Products
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-items">
              {items.map(({ product, quantity }) => (
                <div className="cart-item" key={product.id}>
                  <img src={product.image} alt={product.name} />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <strong style={{ fontSize: '0.9rem' }}>
                        {product.name}
                      </strong>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 28, height: 28 }}
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div
                      style={{
                        color: 'var(--muted)',
                        fontSize: '0.84rem',
                        marginTop: 2,
                      }}
                    >
                      ${product.price.toLocaleString()} each
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div className="qty-controls">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            onUpdateQty(product.id, quantity - 1)
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            onUpdateQty(product.id, quantity + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <strong>
                        ${(product.price * quantity).toLocaleString()}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handlePromoSubmit} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setPromoError('');
                  }}
                  placeholder="Promo code (AU2026)"
                  style={{
                    flex: 1,
                    padding: '9px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
                <button type="submit" className="btn btn-secondary">
                  <Tag size={14} />
                  Apply
                </button>
              </div>
              {promoError && (
                <div style={{ color: '#fca5a5', fontSize: '0.78rem', marginTop: 6 }}>
                  {promoError}
                </div>
              )}
              {totals.promo && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 8,
                    fontSize: '0.8rem',
                    color: 'var(--success)',
                  }}
                >
                  <span>Applied: {totals.promo.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearPromo();
                      setCode('');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--muted)',
                      textDecoration: 'underline',
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            <div className="summary-box" style={{ marginBottom: 14 }}>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="summary-row" style={{ color: 'var(--success)' }}>
                  <span>Promo Discount</span>
                  <span>-${totals.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Tax (8%)</span>
                <span>${totals.tax.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>
                  {totals.shipping === 0
                    ? 'FREE'
                    : `$${totals.shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="summary-row total">
                <span>Grand Total</span>
                <span>${totals.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-danger"
                onClick={onClearCart}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={onCheckout}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
