import { useNavigate } from 'react-router-dom';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80';

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  const image = product.images?.[0] || FALLBACK_IMAGE;
  const price = typeof product.price === 'number'
    ? product.price
    : parseFloat(product.price) || 0;

  return (
    <article
      className="product-card"
      onClick={() => navigate(`/product/${product.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/product/${product.id}`)}
      aria-label={`${product.name} — ₹${price.toLocaleString('en-IN')}`}
    >
      <div className="product-card-image">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={e => { e.target.src = FALLBACK_IMAGE; }}
        />
        {product.stock <= 10 && product.stock > 0 && (
          <span className="product-card-badge">Low Stock</span>
        )}
      </div>
      <div className="product-card-body">
        <span className="product-card-category">{product.category}</span>
        <h3 className="product-card-name">{product.name}</h3>
        <p className="product-card-price">₹{price.toLocaleString('en-IN')}</p>
        {product.sizes && product.sizes.length > 0 && (
          <div className="product-card-sizes">
            {product.sizes.slice(0, 5).map(size => (
              <span key={size} className="size-chip">{size}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
