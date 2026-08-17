import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Plus, ShoppingBag, AlertCircle } from "lucide-react";
import { adminApi } from "../api/adminApi";
import { formatPrice } from "../utils/formatPrice";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .getProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const inStock = products.filter((p) => p.inStock).length;
  const outOfStock = products.length - inStock;

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your Musab Fashion store</p>
        </div>
        <Link to="/products/new" className="admin-btn admin-btn-primary">
          <Plus size={18} />
          Add Product
        </Link>
      </header>

      {error && (
        <div className="admin-error-banner">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="admin-stats-grid">
        <article className="admin-stat-card">
          <Package size={24} />
          <div>
            <strong>{loading ? "..." : products.length}</strong>
            <span>Total Products</span>
          </div>
        </article>
        <article className="admin-stat-card">
          <ShoppingBag size={24} />
          <div>
            <strong>{loading ? "..." : inStock}</strong>
            <span>In Stock</span>
          </div>
        </article>
        <article className="admin-stat-card">
          <AlertCircle size={24} />
          <div>
            <strong>{loading ? "..." : outOfStock}</strong>
            <span>Out of Stock</span>
          </div>
        </article>
      </div>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <h2>Recent Products</h2>
          <Link to="/products">View all</Link>
        </div>

        {loading ? (
          <p className="admin-muted">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="admin-muted">No products yet. Add your first product.</p>
        ) : (
          <div className="admin-recent-list">
            {products.slice(0, 5).map((product) => (
              <div key={product.id} className="admin-recent-item">
                <img src={product.image} alt={product.name} />
                <div>
                  <strong>{product.name}</strong>
                  <span>{formatPrice(product.price)} · {product.type}</span>
                </div>
                <span className={`admin-badge ${product.inStock ? "in-stock" : "out-stock"}`}>
                  {product.inStock ? "In Stock" : "Out of Stock"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
