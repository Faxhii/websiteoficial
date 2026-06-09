import { useState, useCallback } from 'react';
import {
  LayoutDashboard, Package, ShoppingBag, LogOut, Menu, X,
} from 'lucide-react';
import { useAdminAuth } from './context/AdminAuthContext';

const NAV = [
  { id: 'dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { id: 'products',  label: 'Products',   icon: Package },
  { id: 'orders',    label: 'Orders',     icon: ShoppingBag },
];

export default function AdminLayout({ page, onNavigate, children }) {
  const { user, signOut } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'AD';

  const PAGE_TITLES = {
    dashboard: 'Dashboard',
    products:  'Product Management',
    orders:    'Customer Orders',
  };

  function handleNav(id) {
    onNavigate(id);
    setSidebarOpen(false);
  }

  return (
    <div className="admin-root">
      {/* ── Sidebar ── */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-logo">
          <span className="admin-logo-brand">SWIN</span>
          <span className="admin-logo-sub">Admin Panel</span>
        </div>

        <nav className="admin-nav">
          <p className="admin-nav-label">Main</p>
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`admin-nav-item ${page === id ? 'active' : ''}`}
              onClick={() => handleNav(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ fontSize: 12, color: 'var(--admin-muted)', marginBottom: 10, padding: '0 4px' }}>
            {user?.email}
          </div>
          <button
            className="admin-nav-item"
            onClick={signOut}
            style={{ color: 'var(--admin-error)', width: '100%' }}
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 49,
          }}
        />
      )}

      {/* ── Main ── */}
      <div className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => setSidebarOpen(v => !v)}
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                color: 'var(--admin-text)',
                cursor: 'pointer',
                padding: 4,
              }}
              className="admin-hamburger"
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="admin-topbar-title">{PAGE_TITLES[page]}</span>
          </div>

          <div className="admin-topbar-user">
            <span style={{ display: 'none' }} className="admin-email-label">
              {user?.email}
            </span>
            <div className="admin-avatar">{initials}</div>
          </div>
        </header>

        {/* Page content */}
        <main className="admin-page">
          {children}
        </main>
      </div>

      {/* Make hamburger visible on mobile via inline style override */}
      <style>{`
        @media (max-width: 900px) {
          .admin-hamburger { display: flex !important; }
          .admin-email-label { display: block !important; }
        }
      `}</style>
    </div>
  );
}
