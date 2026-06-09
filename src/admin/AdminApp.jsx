import { useState } from 'react';
import './admin.css';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import AdminLogin    from './AdminLogin';
import AdminLayout   from './AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts  from './pages/AdminProducts';
import AdminOrders    from './pages/AdminOrders';

function AdminInner() {
  const { user, loading } = useAdminAuth();
  const [page, setPage] = useState('dashboard');

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#070707',
        flexDirection: 'column',
        gap: 20,
        fontFamily: 'Inter, sans-serif',
      }}>
        <div style={{
          fontSize: 18,
          fontWeight: 900,
          letterSpacing: '0.45em',
          textTransform: 'uppercase',
          color: '#f0f0f0',
        }}>
          SWIN
        </div>
        <div style={{
          width: 32, height: 32,
          border: '2px solid #1e1e1e',
          borderTopColor: '#c9a96e',
          borderRadius: '50%',
          animation: 'adminSpin 0.8s linear infinite',
        }} />
        <style>{`@keyframes adminSpin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  return (
    <AdminLayout page={page} onNavigate={setPage}>
      {page === 'dashboard' && <AdminDashboard onNavigate={setPage} />}
      {page === 'products'  && <AdminProducts />}
      {page === 'orders'    && <AdminOrders />}
    </AdminLayout>
  );
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminInner />
    </AdminAuthProvider>
  );
}
