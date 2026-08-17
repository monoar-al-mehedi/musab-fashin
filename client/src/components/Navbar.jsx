import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { User, ShoppingBag, MoreVertical } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import CollectionMegaMenu from "./CollectionMegaMenu";
import { NAV_COLLECTIONS } from "../constants/collections";
import "../styles/components/Navbar.css";

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openCollectionKey, setOpenCollectionKey] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState({});
  const location = useLocation();
  const { openCart, totalItems } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    setOpenCollectionKey(null);
    setMobileExpanded({});
  }, [location.pathname, location.search]);

  const closeMobile = () => setMobileOpen(false);

  function toggleMobileCollection(key) {
    setMobileExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <MoreVertical size={24} strokeWidth={1.75} />
          </button>
          <Link to="/" className="brand-logo" onClick={closeMobile} aria-label="Musab Fashion Home">
            <img src="/logo.png?v=3" alt="Musab Fashion" className="brand-logo-img" />
          </Link>
        </div>

        <nav className="navbar-center" aria-label="Main navigation">
          <ul className="nav-links">
            {NAV_COLLECTIONS.map((collection) => (
              <li
                key={collection.key}
                className="nav-item-collection"
                onMouseEnter={() => setOpenCollectionKey(collection.key)}
                onMouseLeave={() => setOpenCollectionKey(null)}
              >
                <Link
                  to={collection.path}
                  className={
                    location.pathname === collection.path
                      ? "nav-link active"
                      : "nav-link"
                  }
                >
                  {collection.label}
                </Link>
                {openCollectionKey === collection.key && (
                  <CollectionMegaMenu
                    collection={collection}
                    onClose={() => setOpenCollectionKey(null)}
                  />
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-right">
          <Link
            to={user ? "/profile" : "/login"}
            className="navbar-icon-btn"
            aria-label={user ? "Your account" : "Login"}
          >
            <User size={22} strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            className="navbar-icon-btn cart-icon-btn"
            onClick={openCart}
            aria-label="Shopping bag"
          >
            <ShoppingBag size={22} strokeWidth={1.5} />
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <div className="mobile-overlay" onClick={closeMobile} aria-hidden="true" />
          <nav className="mobile-menu" aria-label="Mobile navigation">
            <ul className="mobile-nav-links">
              <li>
                <Link
                  to="/"
                  className={location.pathname === "/" ? "mobile-nav-link active" : "mobile-nav-link"}
                  onClick={closeMobile}
                >
                  Home
                </Link>
              </li>
              {NAV_COLLECTIONS.map((collection) => (
                <li key={collection.key} className="mobile-collection-group">
                  <button
                    type="button"
                    className="mobile-nav-link mobile-collection-toggle"
                    onClick={() => toggleMobileCollection(collection.key)}
                  >
                    {collection.label}
                  </button>
                  {mobileExpanded[collection.key] && (
                    <ul className="mobile-collection-sublist">
                      <li>
                        <Link
                          to={collection.path}
                          className="mobile-nav-link sub"
                          onClick={closeMobile}
                        >
                          All {collection.label}
                        </Link>
                      </li>
                      {collection.categories.map((category) => (
                        <li key={category.slug}>
                          <Link
                            to={`${collection.path}?sub=${category.slug}`}
                            className="mobile-nav-link sub"
                            onClick={closeMobile}
                          >
                            {category.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              <li>
                <Link
                  to="/shop"
                  className={location.pathname === "/shop" ? "mobile-nav-link active" : "mobile-nav-link"}
                  onClick={closeMobile}
                >
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className={location.pathname === "/contact" ? "mobile-nav-link active" : "mobile-nav-link"}
                  onClick={closeMobile}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}

export default Navbar;
