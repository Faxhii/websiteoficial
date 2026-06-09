import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { cartCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <header className={`header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-inner">
          {/* Brand */}
          <Link to="/" className="brand-logo">SWIN</Link>

          {/* Desktop Nav */}
          <nav className="header-nav">
            <Link
              to="/"
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className={`nav-link ${isActive('/shop') ? 'active' : ''}`}
            >
              Shop
            </Link>
          </nav>

          {/* Actions */}
          <div className="header-actions">
            <button
              className="cart-btn"
              onClick={() => navigate('/cart')}
              aria-label={`Cart with ${cartCount} items`}
            >
              <ShoppingBag size={16} />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="cart-count">{cartCount > 99 ? '99+' : cartCount}</span>
              )}
            </button>

            {/* Hamburger — mobile only */}
            <button
              className="hamburger"
              onClick={() => setMenuOpen(v => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <nav className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <Link to="/" className="mobile-nav-link">Home</Link>
        <Link to="/shop" className="mobile-nav-link">Shop</Link>
        <Link to="/cart" className="mobile-nav-link">
          Cart {cartCount > 0 && `(${cartCount})`}
        </Link>
      </nav>
    </>
  );
}
