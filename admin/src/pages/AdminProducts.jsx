import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { adminApi } from "../api/adminApi";
import { formatPrice } from "../utils/formatPrice";
import "../styles/AdminProducts.css";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;

    setDeletingId(id);
    try {
      await adminApi.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const filtered = products.filter((product) => {
    const q = search.toLowerCase();
    return (
      product.name.toLowerCase().includes(q) ||
      product.type?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Products</h1>
          <p>Manage your store inventory</p>
        </div>
        <Link to="/products/new" className="admin-btn admin-btn-primary">
          <Plus size={18} />
          Add Product
        </Link>
      </header>

      {error && <div className="admin-error-banner">{error}</div>}

      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="admin-muted">{filtered.length} product(s)</span>
      </div>

      {loading ? (
        <p className="admin-muted">Loading products...</p>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state">
          <p>No products found.</p>
          <Link to="/products/new" className="admin-btn admin-btn-primary">
            Add Product
          </Link>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Sizes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-cell">
                      <img src={product.image} alt={product.name} />
                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.colors?.join(", ") || "—"}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.type || "—"}</td>
                  <td>{formatPrice(product.price)}</td>
                  <td>
                    <span className={`admin-badge ${product.inStock ? "in-stock" : "out-stock"}`}>
                      {product.inStock ? "In Stock" : "Out of Stock"}
                    </span>
                  </td>
                  <td>{product.sizes?.join(", ") || "—"}</td>
                  <td>
                    <div className="admin-row-actions">
                      <Link
                        to={`/products/${product.id}/edit`}
                        className="admin-icon-btn"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => handleDelete(product.id, product.name)}
                        disabled={deletingId === product.id}
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
