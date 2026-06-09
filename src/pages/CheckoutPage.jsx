import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80';
const RAZORPAY_KEY   = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_HERE';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.querySelector('script[src*="razorpay"]')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, cartTotal, clearCart } = useCart();

  const [form, setForm] = useState({
    name: '', phone: '', address: '', pincode: '',
  });
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    document.title = 'Checkout — SWIN';
    if (cart.length === 0) navigate('/cart');
  }, [cart, navigate]);

  const shipping   = cartTotal >= 999 ? 0 : 99;
  const orderTotal = cartTotal + shipping;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim())    errs.name    = 'Full name is required';
    if (!/^[6-9]\d{9}$/.test(form.phone)) errs.phone = 'Enter a valid 10-digit Indian mobile number';
    if (!form.address.trim()) errs.address = 'Delivery address is required';
    if (!/^\d{6}$/.test(form.pincode))    errs.pincode = 'Enter a valid 6-digit pincode';
    return errs;
  }

  async function insertOrders(paymentId) {
    // Insert one row per cart item
    const rows = cart.map(({ product, size, quantity }) => ({
      product_id:     product.id,
      quantity,
      size,
      revenue:        product.price * quantity,
      customer_name:  form.name.trim(),
      phone:          form.phone.trim(),
      address:        form.address.trim(),
      pincode:        form.pincode.trim(),
      total_amount:   orderTotal,
      payment_status: 'paid',
      payment_id:     paymentId,
      date:           new Date().toISOString().split('T')[0],
    }));

    const { data, error } = await supabase
      .from('orders')
      .insert(rows)
      .select('id');

    if (error) throw error;

    // Return first inserted order id for confirmation page
    return data?.[0]?.id;
  }

  async function handlePayNow() {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setPayError('');
    setPaying(true);

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      setPayError('Failed to load payment gateway. Check your internet connection.');
      setPaying(false);
      return;
    }

    const amountPaise = Math.round(orderTotal * 100); // Razorpay works in paise

    const options = {
      key:         RAZORPAY_KEY,
      amount:      amountPaise,
      currency:    'INR',
      name:        'SWIN',
      description: `Order — ${cart.length} item${cart.length > 1 ? 's' : ''}`,
      image:       '',  // add logo URL here if you have one
      prefill: {
        name:    form.name.trim(),
        contact: form.phone.trim(),
      },
      theme: {
        color: '#c9a96e',
      },
      modal: {
        ondismiss() {
          setPaying(false);
        },
      },
      handler: async function (response) {
        try {
          const orderId = await insertOrders(response.razorpay_payment_id);
          clearCart();
          navigate(`/order-confirmation/${orderId}`, {
            state: {
              orderId,
              paymentId:  response.razorpay_payment_id,
              items:      cart,
              total:      orderTotal,
              customerName: form.name.trim(),
            },
          });
        } catch (err) {
          console.error('Order insert error:', err);
          setPayError('Payment succeeded but order recording failed. Please contact support with payment ID: ' + response.razorpay_payment_id);
          setPaying(false);
        }
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp) {
        setPayError(`Payment failed: ${resp.error.description}`);
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      setPayError('Could not open payment gateway. Please try again.');
      setPaying(false);
    }
  }

  if (cart.length === 0) return null;

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container">
        <div style={{ padding: '48px 0 24px' }}>
          <span className="section-eyebrow">Almost There</span>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800 }}>
            Checkout
          </h1>
        </div>

        <div className="checkout-layout checkout-page" style={{ paddingBottom: 80 }}>
          {/* ── Left: Form ── */}
          <div>
            <div className="checkout-form-card">
              {/* Delivery Info */}
              <h2 className="checkout-section-title">Delivery Details</h2>

              <div className="form-group">
                <label className="form-label" htmlFor="name">Full Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="Arjun Sharma"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
                {errors.name && (
                  <p style={{ fontSize: 12, color: 'var(--error)', marginTop: 4 }}>{errors.name}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phone">Mobile Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={10}
                  autoComplete="tel"
                />
                {errors.phone && (
                  <p style={{ fontSize: 12, color: 'var(--error)', marginTop: 4 }}>{errors.phone}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="address">Delivery Address</label>
                <textarea
                  id="address"
                  name="address"
                  className="form-input"
                  placeholder="House/Flat No., Street, Area, City, State"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  style={{ resize: 'vertical', minHeight: 80 }}
                  autoComplete="street-address"
                />
                {errors.address && (
                  <p style={{ fontSize: 12, color: 'var(--error)', marginTop: 4 }}>{errors.address}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pincode">Pincode</label>
                <input
                  id="pincode"
                  name="pincode"
                  type="text"
                  className="form-input"
                  placeholder="400001"
                  value={form.pincode}
                  onChange={handleChange}
                  maxLength={6}
                  style={{ maxWidth: 200 }}
                />
                {errors.pincode && (
                  <p style={{ fontSize: 12, color: 'var(--error)', marginTop: 4 }}>{errors.pincode}</p>
                )}
              </div>

              {/* Payment Section */}
              <h2 className="checkout-section-title" style={{ marginTop: 32 }}>Payment</h2>

              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Choose your preferred payment method via Razorpay:
              </p>

              <div className="payment-methods">
                {['UPI', 'Google Pay', 'Paytm', 'PhonePe', 'Credit Card', 'Debit Card', 'Net Banking'].map(m => (
                  <span key={m} className="payment-badge">{m}</span>
                ))}
              </div>

              {payError && (
                <div style={{
                  padding: '14px 16px',
                  background: 'rgba(231, 76, 60, 0.1)',
                  border: '1px solid rgba(231, 76, 60, 0.3)',
                  borderRadius: 8,
                  fontSize: 14,
                  color: 'var(--error)',
                  marginBottom: 20,
                }}>
                  {payError}
                </div>
              )}

              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={handlePayNow}
                disabled={paying}
                id="pay-now-btn"
              >
                {paying ? (
                  <><Loader size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> Processing…</>
                ) : (
                  <><Lock size={16} /> Pay ₹{orderTotal.toLocaleString('en-IN')} Securely</>
                )}
              </button>

              <p style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                textAlign: 'center',
                marginTop: 12,
              }}>
                🔒 Your payment is encrypted and processed by Razorpay
              </p>
            </div>
          </div>

          {/* ── Right: Order Summary ── */}
          <div className="checkout-order-summary">
            <h2 className="cart-summary-title" style={{ marginBottom: 24 }}>Your Order</h2>

            {cart.map(({ product, size, quantity }) => {
              const image = product.images?.[0] || FALLBACK_IMAGE;
              const price = typeof product.price === 'number'
                ? product.price
                : parseFloat(product.price) || 0;

              return (
                <div className="checkout-order-item" key={`${product.id}-${size}`}>
                  <div className="checkout-order-item-img">
                    <img
                      src={image}
                      alt={product.name}
                      onError={e => { e.target.src = FALLBACK_IMAGE; }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p className="checkout-order-item-name">{product.name}</p>
                    <p className="checkout-order-item-meta">
                      Size: {size} &nbsp;·&nbsp; Qty: {quantity}
                    </p>
                  </div>
                  <p className="checkout-order-item-price">
                    ₹{(price * quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              );
            })}

            <div style={{
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}>
              <div className="summary-row">
                <span>Subtotal</span>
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
              <div className="summary-row total">
                <span>Total</span>
                <span className="amount">₹{orderTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
