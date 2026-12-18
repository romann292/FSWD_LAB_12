import {
  LogOut,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  User as UserIcon,
  X,
} from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenOrders: () => void;
  apiOnline: boolean;
}

export function Navbar({
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  user,
  onOpenAuth,
  onLogout,
  onOpenOrders,
  apiOnline,
}: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a href="#top" className="brand">
          <span className="brand-icon">
            <ShoppingBag size={20} />
          </span>
          <span>NovaStore</span>
        </a>

        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search laptops, audio, cameras..."
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="nav-actions">
          <span
            className="status-pill"
            title={
              apiOnline
                ? 'Connected to NestJS API on /api'
                : 'Using local fallback state (start NestJS backend for PostgreSQL sync)'
            }
          >
            <span className={`status-dot ${apiOnline ? 'online' : 'offline'}`} />
            {apiOnline ? 'API Connected' : 'Local State'}
          </span>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenOrders}
          >
            <Package size={16} />
            Orders
          </button>

          {user ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onLogout}
              title={`Signed in as ${user.email}`}
            >
              <LogOut size={16} />
              {user.name.split(' ')[0]}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onOpenAuth}
            >
              <UserIcon size={16} />
              Sign In
            </button>
          )}

          <button
            type="button"
            className="btn btn-primary cart-btn"
            onClick={onOpenCart}
          >
            <ShoppingCart size={17} />
            Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
