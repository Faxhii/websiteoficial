import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product,      setProduct]      = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);
  const [activeImage,  setActiveImage]  = useState(0);
  const [added,        setAdded]        = useState(false);
  const [error,        setError]        = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  async function fetchProduct() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      setProduct(data);
      document.title = `${data.name} — SWIN`;

      // ✅ FIX: Auto-select the first available size immediately on load
      // so Add to Cart and Buy Now buttons always work without the user
      // having to manually pick a size first.
      const sizes = data.sizes && data.sizes.length > 0 ? data.sizes : ['One Size'];
      setSelectedSize(sizes[0]);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }

  // ✅ FIX: If the product has no sizes in DB, show 'One Size' as a fallback
  // so the size section always renders and buttons are never blocked.
  function getEffectiveSizes(p) {
    if (!p) return ['One Size'];
    if (p.sizes && Array.isArray(p.sizes) && p.sizes.length > 0) return p.sizes;
    return ['One Size'];
  }

  // ✅ FIX: Robust price parsing — handles number, string "349", or null from Supabase
  function getPrice(p) {
    if (!p) return 0;
    const raw = p.price;
    if (raw === null || raw === undefined) return 0;
    const parsed = typeof raw === 'number'
      ? raw
      : parseFloat(String(raw).replace(/[^0-9.]/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }

  function handleAddToCart() {
    const sizeToUse = selectedSize || getEffectiveSizes(product)[0];
    setError('');
    addToCart(product, sizeToUse, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  function handleBuyNow() {
    const sizeToUse = selectedSize || getEffectiveSizes(product)[0];
    addToCart(product, sizeToUse, 1);
    navigate('/checkout');
  }

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="loading-page">
          <div className="spinner" />
          <p className="loading-text">Loading Product</p>
        </div>
      </div>
    );
  }

  /* ── Not found ── */
  if (!product) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <h2 style={{ marginBottom: 16 }}>Product not found</h2>
          <Link to="/shop" className="btn btn-outline">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const images         = (product.images && product.images.length > 0) ? product.images : [FALLBACK_IMAGE];
  const price          = getPrice(product);
  const effectiveSizes = getEffectiveSizes(product);
  const isOutOfStock   = product.stock !== undefined && product.stock !== null && Number(product.stock) === 0;

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span className="breadcrumb-sep">/</span>
          <Link to="/shop">Shop</Link>
          <span className="breadcrumb-sep">/</span>
          <Link to={`/shop?category=${product.category}`}>{product.category}</Link>
          <span className="breadcrumb-sep">/</span>
          <span style={{ color: 'var(--text-secondary)' }}>{product.name}</span>
        </div>

        <div className="product-detail">
          <div className="product-detail-grid">

            {/* ── Gallery ── */}
            <div className="product-gallery">
              <div className="product-main-image">
                <img
                  src={images[activeImage] || FALLBACK_IMAGE}
                  alt={product.name}
                  onError={e => { e.target.src = FALLBACK_IMAGE; }}
                />
              </div>
              {images.length > 1 && (
                <div className="product-thumbnails">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      className={`product-thumb ${activeImage === i ? 'active' : ''}`}
                      onClick={() => setActiveImage(i)}
                      aria-label={`View image ${i + 1}`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} view ${i + 1}`}
                        onError={e => { e.target.src = FALLBACK_IMAGE; }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Product Info ── */}
            <div className="product-info">

              {/* Category + Name */}
              <div>
                <span className="product-info-category">{product.category}</span>
                <h1 className="product-info-name">{product.name}</h1>
              </div>

              {/* Price */}
              <div className="product-info-price">
                {price > 0
                  ? `₹${price.toLocaleString('en-IN')}`
                  : <span style={{ fontSize: 18, color: 'var(--text-muted)' }}>Price not set</span>
                }
              </div>

              {/* Stock status */}
              {isOutOfStock ? (
                <div style={{ fontSize: 13, color: 'var(--error)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--error)', display: 'inline-block' }} />
                  Out of Stock
                </div>
              ) : (
                <div className="stock-badge">
                  {product.stock && Number(product.stock) <= 10
                    ? `Only ${product.stock} left`
                    : 'In Stock'
                  }
                </div>
              )}

              <div className="product-divider" />

              {/* ✅ Size Selector — always renders, first size auto-selected */}
              <div className="size-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="size-label">Size</span>
                  {selectedSize && (
                    <span style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 600 }}>
                      Selected: {selectedSize}
                    </span>
                  )}
                </div>
                <div className="size-buttons">
                  {effectiveSizes.map(size => (
                    <button
                      key={size}
                      className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedSize(size);
                        setError('');
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {error && (
                  <p style={{ fontSize: 13, color: 'var(--error)', marginTop: 4 }}>{error}</p>
                )}
              </div>

              {/* ✅ Add to Cart + Buy Now — no longer blocked by missing size */}
              <div className="add-to-cart-section">
                <button
                  className="btn btn-primary btn-lg btn-full"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  id="add-to-cart-btn"
                >
                  {isOutOfStock ? (
                    'Out of Stock'
                  ) : added ? (
                    <><Check size={18} /> Added to Cart!</>
                  ) : (
                    <><ShoppingBag size={18} /> Add to Cart</>
                  )}
                </button>
                <button
                  className="btn btn-outline btn-lg btn-full"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  id="buy-now-btn"
                >
                  Buy Now
                </button>
              </div>

              <div className="product-divider" />

              {/* Description */}
              {product.description && (
                <div>
                  <p className="size-label" style={{ marginBottom: 12 }}>Description</p>
                  <p className="product-info-desc">{product.description}</p>
                </div>
              )}

              {/* Back */}
              <button
                className="btn btn-ghost"
                onClick={() => navigate(-1)}
                style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
              >
                <ArrowLeft size={16} /> Back
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
