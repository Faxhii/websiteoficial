import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { CheckCircle, Package } from 'lucide-react';
import { supabase } from '../lib/supabase';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80';

export default function OrderConfirmPage() {
  const { id } = useParams();
  const { state } = useLocation();

  // State passed from checkout
  const passedItems       = state?.items        || [];
  const passedTotal       = state?.total        || 0;
  const passedCustomerName= state?.customerName || '';
  const passedPaymentId   = state?.paymentId    || '';

  const [order, setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Order Confirmed — SWIN';
    if (id) fetchOrder();
    else setLoading(false);
  }, [id]);

  async function fetchOrder() {
    try {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .single();
      setOrder(data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }

  // Determine what to display
  const customerName = order?.customer_name || passedCustomerName || 'Customer';
  const totalAmount  = order?.total_amount  || passedTotal;
  const paymentId    = order?.payment_id    || passedPaymentId;
  const displayItems = passedItems;

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="loading-page">
          <div className="spinner" />
          <p className="loading-text">Loading Order</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container">
        <div className="confirm-page">
          <div className="confirm-card">
            {/* Success Icon */}
            <div className="confirm-icon">
              <CheckCircle size={40} />
            </div>

            {/* Thank You */}
            <div>
              <h1 className="confirm-title">Thank You!</h1>
              <p className="confirm-subtitle">
                Hi {customerName.split(' ')[0]}, your order has been placed successfully.
                We'll send you shipping updates soon.
              </p>
            </div>

            {/* Order ID */}
            {id && (
              <div className="confirm-order-id">
                <p className="confirm-order-id-label">Order ID</p>
                <p className="confirm-order-id-value">{id}</p>
              </div>
            )}

            {/* Payment ID */}
            {paymentId && (
              <div className="confirm-order-id" style={{ marginTop: -16 }}>
                <p className="confirm-order-id-label">Payment Reference</p>
                <p className="confirm-order-id-value">{paymentId}</p>
              </div>
            )}

            {/* Items */}
            {displayItems.length > 0 && (
              <div className="confirm-items" style={{ width: '100%' }}>
                {displayItems.map(({ product, size, quantity }) => {
                  const image = product.images?.[0] || FALLBACK_IMAGE;
                  const price = typeof product.price === 'number'
                    ? product.price
                    : parseFloat(product.price) || 0;

                  return (
                    <div className="confirm-item" key={`${product.id}-${size}`}>
                      <div className="confirm-item-img">
                        <img
                          src={image}
                          alt={product.name}
                          onError={e => { e.target.src = FALLBACK_IMAGE; }}
                        />
                      </div>
                      <div className="confirm-item-details">
                        <p className="confirm-item-name">{product.name}</p>
                        <p className="confirm-item-meta">
                          Size: {size} &nbsp;·&nbsp; Qty: {quantity}
                        </p>
                      </div>
                      <p className="confirm-item-price">
                        ₹{(price * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Total */}
            {totalAmount > 0 && (
              <div className="confirm-total">
                <span className="confirm-total-label">Total Paid</span>
                <span className="confirm-total-amount">
                  ₹{Number(totalAmount).toLocaleString('en-IN')}
                </span>
              </div>
            )}

            {/* Status Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 20px',
              background: 'rgba(62, 207, 142, 0.08)',
              border: '1px solid rgba(62, 207, 142, 0.2)',
              borderRadius: 8,
              fontSize: 14,
              color: 'var(--success)',
              fontWeight: 500,
            }}>
              <Package size={16} />
              <span>Your order is being prepared for dispatch</span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 12, width: '100%', flexWrap: 'wrap' }}>
              <Link to="/shop" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                Continue Shopping
              </Link>
              <Link to="/" className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
