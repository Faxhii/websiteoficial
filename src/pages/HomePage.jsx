import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Truck, RefreshCw, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ProductCard from '../components/ProductCard';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80',
  'https://images.unsplash.com/photo-1594938298603-c8148c4b4ab4?w=800&q=80',
  'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80',
];

export default function HomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'SWIN — Wear the Silence';
    fetchFeatured();
  }, []);

  async function fetchFeatured() {
    try {
      const { data } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(4);
      setProducts(data || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrapper page-fade-in">
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-grid" />

        <div className="hero-content">
          <div className="hero-text">
            <span className="hero-eyebrow">New Collection 2025</span>
            <h1 className="hero-title">SWIN</h1>
            <p className="hero-subtitle">
              Wear the Silence. Premium clothing for those who let quality
              speak louder than noise.
            </p>
            <div className="hero-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/shop')}
              >
                Shop Now <ArrowRight size={16} />
              </button>
              <button
                className="btn btn-outline btn-lg"
                onClick={() => navigate('/shop?category=Hoodies')}
              >
                Explore Hoodies
              </button>
            </div>
          </div>

          {/* Hero image grid — hidden on mobile via CSS */}
          <div className="hero-image-grid">
            {HERO_IMAGES.map((src, i) => (
              <div className="hero-image-card" key={i}>
                <img
                  src={src}
                  alt={`SWIN lookbook ${i + 1}`}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES STRIP ── */}
      <div className="features-strip">
        <div className="container">
          <div className="features-strip-inner">
            {[
              { icon: <Truck size={18} />, title: 'Free Delivery', sub: 'On orders above ₹999' },
              { icon: <Shield size={18} />, title: 'Secure Payments', sub: 'UPI, Cards, Wallets' },
              { icon: <RefreshCw size={18} />, title: 'Easy Returns', sub: '7-day hassle-free' },
              { icon: <Star size={18} />,  title: 'Premium Quality', sub: '100% genuine fabrics' },
            ].map(({ icon, title, sub }) => (
              <div className="feature-item" key={title}>
                <div className="feature-icon">{icon}</div>
                <div className="feature-text">
                  <h4>{title}</h4>
                  <p>{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── FEATURED PRODUCTS ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Curated Picks</span>
              <h2 className="section-title">Featured Products</h2>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-page" style={{ minHeight: 360 }}>
              <div className="spinner" />
              <p className="loading-text">Loading</p>
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <p>No products found. Please run the Supabase migration first.</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section style={{
        background: 'linear-gradient(135deg, #111 0%, #1a1506 50%, #111 100%)',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '80px 0',
        textAlign: 'center',
      }}>
        <div className="container">
          <span className="section-eyebrow">Limited Edition</span>
          <h2 style={{
            fontSize: 'clamp(32px, 5vw, 56px)',
            fontWeight: 900,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'var(--text-primary)',
            marginBottom: 20,
          }}>
            The Drop is Live
          </h2>
          <p style={{
            fontSize: 17,
            color: 'var(--text-secondary)',
            marginBottom: 36,
            maxWidth: 480,
            margin: '0 auto 36px',
          }}>
            New arrivals just dropped. Shop the full collection before they sell out.
          </p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/shop')}>
            Shop the Collection <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
