import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage          from './pages/HomePage';
import ShopPage          from './pages/ShopPage';
import ProductPage       from './pages/ProductPage';
import CartPage          from './pages/CartPage';
import CheckoutPage      from './pages/CheckoutPage';
import OrderConfirmPage  from './pages/OrderConfirmPage';
import AdminApp          from './admin/AdminApp';

function StoreLayout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function AppInner() {
  const location = useLocation();

  // Admin section — no store header/footer
  if (location.pathname.startsWith('/admin')) {
    return <AdminApp />;
  }

  return (
    <CartProvider>
      <StoreLayout>
        <Routes>
          <Route path="/"                        element={<HomePage />} />
          <Route path="/shop"                    element={<ShopPage />} />
          <Route path="/product/:id"             element={<ProductPage />} />
          <Route path="/cart"                    element={<CartPage />} />
          <Route path="/checkout"                element={<CheckoutPage />} />
          <Route path="/order-confirmation/:id"  element={<OrderConfirmPage />} />
          {/* Fallback */}
          <Route path="*" element={
            <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 24, padding: 80 }}>
              <h1 style={{ fontSize: 48, fontWeight: 900, letterSpacing: '0.1em' }}>404</h1>
              <p style={{ color: 'var(--text-muted)' }}>Page not found</p>
              <a href="/" className="btn btn-primary">Go Home</a>
            </div>
          } />
        </Routes>
      </StoreLayout>
    </CartProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
