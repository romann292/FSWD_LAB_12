import { Package, X } from 'lucide-react';
import { Order } from '../types';

interface OrdersModalProps {
  orders: Order[];
  onClose: () => void;
}

export function OrdersModal({ orders, onClose }: OrdersModalProps) {
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Package size={20} />
            Your Orders ({orders.length})
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close orders modal"
          >
            <X size={18} />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <p>No orders placed yet. Add items to your cart and checkout!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {orders.map((order) => (
              <div
                key={order.orderNumber}
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <strong>{order.orderNumber}</strong>
                  <span className="badge badge-emerald">{order.status}</span>
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                  {order.fullName} • {order.city || 'Islamabad'} •{' '}
                  {new Date(order.createdAt).toLocaleDateString()}
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 8,
                    fontWeight: 700,
                  }}
                >
                  <span>{order.items.length} item(s)</span>
                  <span>${order.totals.grandTotal.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
