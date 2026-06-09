import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">SWIN</div>
            <p className="footer-tagline">
              Premium clothing crafted for those who prefer the silence between the noise.
              Quality that speaks without words.
            </p>
          </div>

          <div>
            <p className="footer-col-title">Shop</p>
            <div className="footer-links">
              <Link to="/shop" className="footer-link">All Products</Link>
              <Link to="/shop?category=Shirts" className="footer-link">Shirts</Link>
              <Link to="/shop?category=Pants" className="footer-link">Pants</Link>
              <Link to="/shop?category=Hoodies" className="footer-link">Hoodies</Link>
              <Link to="/shop?category=Accessories" className="footer-link">Accessories</Link>
            </div>
          </div>

          <div>
            <p className="footer-col-title">Support</p>
            <div className="footer-links">
              <span className="footer-link">Size Guide</span>
              <span className="footer-link">Shipping Policy</span>
              <span className="footer-link">Returns</span>
              <span className="footer-link">Contact Us</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} SWIN. All rights reserved.
          </p>
          <p className="footer-copy">Made in India 🇮🇳</p>
        </div>
      </div>
    </footer>
  );
}
