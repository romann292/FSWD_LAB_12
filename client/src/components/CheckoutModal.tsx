import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { CartTotals, Order, User } from '../types';

interface CheckoutModalProps {
  onClose: () => void;
  totals: CartTotals;
  user: User | null;
  onPlaceOrder: (formData: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    paymentMethod: string;
  }) => Promise<Order>;
}

export function CheckoutModal({
  onClose,
  totals,
  user,
  onPlaceOrder,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '+92 300 1234567');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Islamabad');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || address.trim().length < 4) {
      setError('Please enter your full name and a valid delivery address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        paymentMethod,
      });
      setConfirmedOrder(order);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to place order right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{confirmedOrder ? 'Order Confirmed' : 'Checkout'}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close checkout"
          >
            <X size={18} />
          </button>
        </div>

        {confirmedOrder ? (
          <div style={{ textAlign: 'center', padding: '14px 8px' }}>
            <CheckCircle2
              size={52}
              color="var(--success)"
              style={{ marginBottom: 10 }}
            />
            <h3 style={{ margin: '0 0 6px' }}>
              Thank you, {confirmedOrder.fullName}!
            </h3>
            <p style={{ color: 'var(--muted)', margin: '0 0 16px' }}>
              Order <strong>{confirmedOrder.orderNumber}</strong> has been
              placed ({confirmedOrder.status}).
            </p>
            <div className="summary-box" style={{ textAlign: 'left', marginBottom: 18 }}>
              <div className="summary-row">
                <span>Items</span>
                <span>{confirmedOrder.items.length} line(s)</span>
              </div>
              <div className="summary-row">
                <span>Payment Method</span>
                <span style={{ textTransform: 'uppercase' }}>
                  {confirmedOrder.paymentMethod}
                </span>
              </div>
              <div className="summary-row total">
                <span>Total Paid</span>
                <span>${confirmedOrder.totals.grandTotal.toFixed(2)}</span>
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="error-banner">{error}</div>}

            <div className="form-group">
              <label htmlFor="checkout-name">Full Name</label>
              <input
                id="checkout-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
              }}
            >
              <div className="form-group">
                <label htmlFor="checkout-email">Email</label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="checkout-phone">Phone</label>
                <input
                  id="checkout-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="checkout-address">Delivery Address</label>
              <input
                id="checkout-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Street, Sector..."
                required
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
              }}
            >
              <div className="form-group">
                <label htmlFor="checkout-city">City</label>
                <input
                  id="checkout-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="checkout-payment">Payment Method</label>
                <select
                  id="checkout-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="card">Credit / Debit Card</option>
                  <option value="cod">Cash on Delivery</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>
            </div>

            <div className="summary-box" style={{ marginBottom: 16 }}>
              <div className="summary-row total" style={{ borderTop: 'none', paddingTop: 0 }}>
                <span>Order Total</span>
                <span>${totals.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
