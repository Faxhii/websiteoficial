import { useEffect, useState } from 'react';
import { Package, ShoppingBag, TrendingUp, Users } from 'lucide-react';
import { supabase } from '../../lib/supabase';

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="admin-stat">
      <div className="admin-stat-icon" style={{ background: bg, color }}>
        <Icon size={18} />
      </div>
      <div className="admin-stat-label">{label}</div>
      <div className="admin-stat-value">{value}</div>
    </div>
  );
}

export default function AdminDashboard({ onNavigate }) {
  const [stats, setStats]     = useState({ products: 0, orders: 0, revenue: 0, customers: 0 });
  const [recent, setRecent]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const [{ count: products }, { count: orders }, { data: orderData }] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('total_amount, customer_name, payment_status, created_at, date')
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      const revenue = (orderData || [])
        .filter(o => o.payment_status === 'paid')
        .reduce((s, o) => s + (parseFloat(o.total_amount) || 0), 0);

      const uniqueCustomers = new Set(
        (orderData || []).filter(o => o.customer_name).map(o => o.customer_name)
      ).size;

      setStats({ products: products || 0, orders: orders || 0, revenue, customers: uniqueCustomers });
      setRecent(orderData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner" />
      </div>
    );
  }

  return (
    <div>
      {/* Stats */}
      <div className="admin-stats">
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats.products}
          color="#c9a96e"
          bg="rgba(201,169,110,0.12)"
        />
        <StatCard
          icon={ShoppingBag}
          label="Total Orders"
          value={stats.orders}
          color="#3ecf8e"
          bg="rgba(62,207,142,0.1)"
        />
        <StatCard
          icon={TrendingUp}
          label="Revenue (Recent)"
          value={`₹${stats.revenue.toLocaleString('en-IN')}`}
          color="#3b82f6"
          bg="rgba(59,130,246,0.1)"
        />
        <StatCard
          icon={Users}
          label="Customers"
          value={stats.customers}
          color="#a855f7"
          bg="rgba(168,85,247,0.1)"
        />
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
        <button
          className="admin-card"
          onClick={() => onNavigate('products')}
          style={{
            padding: 24,
            border: '1px dashed rgba(201,169,110,0.3)',
            cursor: 'pointer',
            background: 'rgba(201,169,110,0.04)',
            borderRadius: 8,
            textAlign: 'left',
            transition: 'border-color 0.15s, background 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'rgba(201,169,110,0.6)';
            e.currentTarget.style.background = 'rgba(201,169,110,0.08)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'rgba(201,169,110,0.3)';
            e.currentTarget.style.background = 'rgba(201,169,110,0.04)';
          }}
        >
          <Package size={24} color="#c9a96e" style={{ marginBottom: 12 }} />
          <p style={{ fontWeight: 700, color: 'var(--admin-text)', marginBottom: 4 }}>
            Manage Products
          </p>
          <p style={{ fontSize: 13, color: 'var(--admin-muted)' }}>
            Add, edit or delete products, upload images
          </p>
        </button>

        <button
          className="admin-card"
          onClick={() => onNavigate('orders')}
          style={{
            padding: 24,
            border: '1px dashed rgba(62,207,142,0.3)',
            cursor: 'pointer',
            background: 'rgba(62,207,142,0.04)',
            borderRadius: 8,
            textAlign: 'left',
            transition: 'border-color 0.15s, background 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'rgba(62,207,142,0.6)';
            e.currentTarget.style.background = 'rgba(62,207,142,0.08)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'rgba(62,207,142,0.3)';
            e.currentTarget.style.background = 'rgba(62,207,142,0.04)';
          }}
        >
          <ShoppingBag size={24} color="#3ecf8e" style={{ marginBottom: 12 }} />
          <p style={{ fontWeight: 700, color: 'var(--admin-text)', marginBottom: 4 }}>
            View Orders
          </p>
          <p style={{ fontSize: 13, color: 'var(--admin-muted)' }}>
            Customer orders from the storefront
          </p>
        </button>
      </div>

      {/* Recent orders */}
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Recent Orders</span>
          <button
            className="admin-btn admin-btn-secondary admin-btn-sm"
            onClick={() => onNavigate('orders')}
          >
            View All
          </button>
        </div>
        {recent.length === 0 ? (
          <div className="admin-empty">
            <ShoppingBag size={32} style={{ opacity: 0.3 }} />
            <h3>No orders yet</h3>
            <p>Orders placed on the store will appear here</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{o.customer_name || '—'}</td>
                    <td>₹{Number(o.total_amount || 0).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`admin-badge ${o.payment_status === 'paid' ? 'admin-badge-paid' : 'admin-badge-pending'}`}>
                        {o.payment_status === 'paid' ? '✓ Paid' : 'Pending'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--admin-muted)', fontSize: 12 }}>
                      {o.date || o.created_at?.split('T')[0] || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
