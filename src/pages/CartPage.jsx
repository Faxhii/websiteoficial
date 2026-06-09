import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80';

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();

  useEffect(() => {
    document.title = `Cart (${cartCount}) — SWIN`;
  }, [cartCount]);

  const shipping = cartTotal >= 999 ? 0 : 99;
  const orderTotal = cartTotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="page-wrapper page-fade-in">
        <div className="container">
          <div className="cart-empty">
            <ShoppingBag size={72} className="cart-empty-icon" />
            <h2>Your cart is empty</h2>
            <p>Add some items to get started</p>
            <Link to="/shop" className="btn btn-primary btn-lg">
              Browse Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container">
        <div style={{ padding: '48px 0 24px' }}>
          <span className="section-eyebrow">Review Your Order</span>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800 }}>
            Shopping Cart
          </h1>
        </div>

        <div className="cart-layout cart-page">
          {/* ── Cart Items ── */}
          <div>
            <div className="cart-items">
              {cart.map(({ product, size, quantity }) => {
                const image = product.images?.[0] || FALLBACK_IMAGE;
                const price = typeof product.price === 'number'
                  ? product.price
                  : parseFloat(product.price) || 0;

                return (
                  <div className="cart-item" key={`${product.id}-${size}`}>
                    {/* Image */}
                    <div
                      className="cart-item-image"
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      <img
                        src={image}
                        alt={product.name}
                        onError={e => { e.target.src = FALLBACK_IMAGE; }}
                      />
                    </div>

                    {/* Info */}
                    <div className="cart-item-info">
                      <h3
                        className="cart-item-name"
                        onClick={() => navigate(`/product/${product.id}`)}
                        style={{ cursor: 'pointer' }}
                      >
                        {product.name}
                      </h3>
                      <p className="cart-item-meta">
                        {product.category} &nbsp;·&nbsp; Size: {size}
                      </p>
                      <p className="cart-item-price">
                        ₹{(price * quantity).toLocaleString('en-IN')}
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        ₹{price.toLocaleString('en-IN')} each
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(product.id, size, quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(product.id, size, quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="remove-btn"
                        onClick={() => removeFromCart(product.id, size)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 16 }}>
              <Link
                to="/shop"
                style={{
                  fontSize: 13,
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  width: 'fit-content',
                }}
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* ── Order Summary ── */}
          <div className="cart-summary">
            <h2 className="cart-summary-title">Order Summary</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="summary-row">
                <span>Subtotal ({cartCount} items)</span>
                <span>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>
                  {shipping === 0
                    ? <span style={{ color: 'var(--success)' }}>Free</span>
                    : `₹${shipping}`
                  }
                </span>
              </div>
              {shipping > 0 && (
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Add ₹{(999 - cartTotal).toLocaleString('en-IN')} more for free shipping
                </p>
              )}
            </div>

            <div className="summary-row total">
              <span>Total</span>
              <span className="amount">₹{orderTotal.toLocaleString('en-IN')}</span>
            </div>

            <button
              className="btn btn-primary btn-full btn-lg"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: 12,
              color: 'var(--text-muted)',
            }}>
              <span>🔒</span>
              <span>Secure Checkout via Razorpay</span>
            </div>

            <div style={{
              display: 'flex',
              gap: 8,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}>
              {['UPI', 'GPay', 'Paytm', 'Cards'].map(m => (
                <span key={m} className="payment-badge">{m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
