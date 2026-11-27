import { Link } from 'react-router-dom'
import { HangerIcon } from './Navbar.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <div className="brand">
            <span className="brand__mark">
              <HangerIcon size={22} />
            </span>
            <span className="brand__text">
              Fashion<em>Mesh</em>
            </span>
          </div>
          <p>
            India's AI-powered fashion aggregator. One search across every platform and every
            local shop — with a virtual trial room built in.
          </p>
          <span className="footer__badge">Made in India 🇮🇳</span>
        </div>

        <div className="footer__col">
          <h4>Explore</h4>
          <Link to="/discover">Discover</Link>
          <Link to="/compare">Compare Prices</Link>
          <Link to="/try-on">Virtual Try-On</Link>
        </div>

        <div className="footer__col">
          <h4>For Sellers</h4>
          <Link to="/seller">List Your Shop</Link>
          <Link to="/seller">Seller Benefits</Link>
          <Link to="/seller">Pricing</Link>
        </div>

        <div className="footer__col">
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <a href="#careers">Careers</a>
          <a href="#contact">Contact</a>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} FashionMesh. All rights reserved.</span>
        <div className="footer__legal">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
        </div>
      </div>
    </footer>
  )
}
