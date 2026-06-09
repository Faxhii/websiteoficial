import { useEffect, useState } from 'react';
import { ShoppingBag, Search, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const STATUS_ALL = 'All';

export default function AdminOrders() {
  const [orders,      setOrders]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [statusFilter,setStatusFilter]= useState(STATUS_ALL);
  const [expanded,    setExpanded]    = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id, customer_name, phone, address, pincode,
          quantity, size, total_amount, payment_status,
          payment_id, tracking_link, date, created_at,
          products ( name, category, images )
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error(err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  async function updateTracking(orderId, link) {
    await supabase
      .from('orders')
      .update({ tracking_link: link })
      .eq('id', orderId);
    setOrders(prev =>
      prev.map(o => o.id === orderId ? { ...o, tracking_link: link } : o)
    );
  }

  // Filter
  const filtered = orders.filter(o => {
    const matchesStatus = statusFilter === STATUS_ALL || o.payment_status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch = !search
      || (o.customer_name || '').toLowerCase().includes(q)
      || (o.phone || '').includes(q)
      || (o.id || '').includes(q);
    return matchesStatus && matchesSearch;
  });

  const totalRevenue = orders
    .filter(o => o.payment_status === 'paid')
    .reduce((s, o) => s + (parseFloat(o.total_amount) || 0), 0);

  const FALLBACK = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=80&q=60';

  return (
    <>
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Customer Orders</h1>
          <p className="admin-page-sub">
            {orders.length} orders · ₹{totalRevenue.toLocaleString('en-IN')} revenue
          </p>
        </div>
        <button
          className="admin-btn admin-btn-secondary"
          onClick={fetchOrders}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
          <Search size={14} style={{
            position: 'absolute', left: 11, top: '50%',
            transform: 'translateY(-50%)', color: 'var(--admin-muted)',
            pointerEvents: 'none',
          }} />
          <input
            className="admin-input"
            placeholder="Search by name, phone, order ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 32 }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[STATUS_ALL, 'paid', 'pending'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="admin-btn admin-btn-sm"
              style={{
                background: statusFilter === s ? 'var(--admin-gold)' : 'var(--admin-card)',
                color: statusFilter === s ? '#000' : 'var(--admin-secondary)',
                border: statusFilter === s ? 'none' : '1px solid var(--admin-border-2)',
                fontWeight: statusFilter === s ? 700 : 500,
                textTransform: 'capitalize',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Orders table */}
      <div className="admin-card">
        {loading ? (
          <div className="admin-loading">
            <div className="admin-spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">
            <ShoppingBag size={36} style={{ opacity: 0.3 }} />
            <h3>No orders found</h3>
            <p>Orders from your storefront will appear here automatically</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Qty / Size</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => {
                  const img = order.products?.images?.[0] || FALLBACK;
                  const isExpanded = expanded === order.id;
                  return (
                    <>
                      <tr
                        key={order.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setExpanded(isExpanded ? null : order.id)}
                      >
                        <td style={{ width: 32, color: 'var(--admin-muted)' }}>
                          <ChevronDown
                            size={14}
                            style={{
                              transform: isExpanded ? 'rotate(180deg)' : 'none',
                              transition: 'transform 0.15s',
                            }}
                          />
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{order.customer_name || '—'}</div>
                          <div style={{ fontSize: 12, color: 'var(--admin-muted)' }}>
                            {order.phone || ''}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img
                              src={img}
                              alt=""
                              className="admin-product-img"
                              style={{ width: 36, height: 46 }}
                              onError={e => { e.target.src = FALLBACK; }}
                            />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>
                                {order.products?.name || '—'}
                              </div>
                              <div style={{ fontSize: 11, color: 'var(--admin-muted)' }}>
                                {order.products?.category || ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontSize: 13 }}>
                          {order.quantity}× &nbsp;
                          <span style={{ color: 'var(--admin-muted)' }}>{order.size}</span>
                        </td>
                        <td style={{ fontWeight: 700, color: '#c9a96e' }}>
                          ₹{Number(order.total_amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td>
                          <span className={`admin-badge ${order.payment_status === 'paid' ? 'admin-badge-paid' : 'admin-badge-pending'}`}>
                            {order.payment_status === 'paid' ? '✓ Paid' : 'Pending'}
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--admin-muted)' }}>
                          {order.date || order.created_at?.split('T')[0] || '—'}
                        </td>
                      </tr>

                      {/* Expanded row — full details */}
                      {isExpanded && (
                        <tr key={`${order.id}-exp`}>
                          <td colSpan={7} style={{ padding: 0 }}>
                            <div style={{
                              background: 'var(--admin-surface)',
                              borderTop: '1px solid var(--admin-border)',
                              borderBottom: '1px solid var(--admin-border)',
                              padding: '20px 24px',
                              display: 'grid',
                              gridTemplateColumns: '1fr 1fr 1fr',
                              gap: 20,
                            }}>
                              {/* Delivery info */}
                              <div>
                                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: 8 }}>
                                  Delivery Address
                                </p>
                                <p style={{ fontSize: 14, color: 'var(--admin-text)', lineHeight: 1.6 }}>
                                  {order.customer_name}<br/>
                                  {order.phone}<br/>
                                  {order.address}<br/>
                                  {order.pincode && `Pincode: ${order.pincode}`}
                                </p>
                              </div>

                              {/* Payment info */}
                              <div>
                                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: 8 }}>
                                  Payment Details
                                </p>
                                <p style={{ fontSize: 13, color: 'var(--admin-text)', lineHeight: 1.6 }}>
                                  <span style={{ color: 'var(--admin-muted)' }}>Order ID:</span><br/>
                                  <span style={{ fontFamily: 'monospace', fontSize: 11, wordBreak: 'break-all', color: 'var(--admin-secondary)' }}>
                                    {order.id}
                                  </span>
                                </p>
                                {order.payment_id && (
                                  <p style={{ fontSize: 11, color: 'var(--admin-muted)', marginTop: 6 }}>
                                    Payment Ref: {order.payment_id}
                                  </p>
                                )}
                              </div>

                              {/* Tracking */}
                              <div>
                                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: 8 }}>
                                  Tracking Link
                                </p>
                                <input
                                  className="admin-input"
                                  placeholder="Paste courier tracking URL…"
                                  defaultValue={order.tracking_link || ''}
                                  style={{ fontSize: 13 }}
                                  onBlur={e => {
                                    const val = e.target.value.trim();
                                    if (val !== (order.tracking_link || '')) {
                                      updateTracking(order.id, val);
                                    }
                                  }}
                                />
                                {order.tracking_link && (
                                  <a
                                    href={order.tracking_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ fontSize: 12, color: 'var(--admin-gold)', marginTop: 6, display: 'block' }}
                                  >
                                    Open tracking link →
                                  </a>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
