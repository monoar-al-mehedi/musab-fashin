import { Link } from "react-router-dom";
import { Instagram, Facebook, Mail, Phone, MapPin } from "lucide-react";
import { NAV_COLLECTIONS } from "../constants/collections";
import {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  PHONE_DISPLAY,
  WHATSAPP_NUMBER,
  getWhatsAppLink,
} from "../constants/contact";
import WhatsAppIcon from "./WhatsAppIcon";
import "../styles/components/Footer.css";

function Footer() {
  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo-link" aria-label="Musab Fashion Home">
              <img src="/logo.png?v=3" alt="Musab Fashion" className="footer-logo" />
            </Link>
            <h2>Musab Fashion</h2>
            <p>
              Premium menswear, womenswear, kidswear, footwear, and accessories —
              curated for timeless style and everyday elegance.
            </p>
          </div>

          <div className="footer-column">
            <h3>Collections</h3>
            <nav aria-label="Footer collections">
              {NAV_COLLECTIONS.map((collection) => (
                <Link key={collection.key} to={collection.path}>
                  {collection.label}
                </Link>
              ))}
              <Link to="/shop" className="footer-link-accent">
                Shop All Products
              </Link>
            </nav>
          </div>

          <div className="footer-column">
            <h3>Customer Care</h3>
            <nav aria-label="Footer customer care">
              <Link to="/contact">Contact Us</Link>
              <Link to="/profile">My Account</Link>
              <Link to="/login">Login</Link>
              <Link to="/register">Create Account</Link>
            </nav>
          </div>

          <div className="footer-column footer-contact">
            <h3>Get in Touch</h3>
            <a href={`tel:+${WHATSAPP_NUMBER}`} className="footer-contact-item">
              <Phone size={16} />
              {PHONE_DISPLAY}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="footer-contact-item">
              <Mail size={16} />
              {CONTACT_EMAIL}
            </a>
            <p className="footer-contact-item footer-address">
              <MapPin size={16} />
              {CONTACT_ADDRESS}
            </p>
            <div className="footer-socials">
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="footer-social-whatsapp"
              >
                <WhatsAppIcon size={18} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Musab Fashion. All rights reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/">Home</Link>
            <Link to="/shop">Shop</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
