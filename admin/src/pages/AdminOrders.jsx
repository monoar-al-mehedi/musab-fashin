import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { adminApi } from "../api/adminApi";
import { formatPrice } from "../utils/formatPrice";
import "../styles/AdminOrders.css";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    adminApi
      .getOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(id, status) {
    setSavingId(id);
    setError("");
    try {
      const { order } = await adminApi.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((item) => (item.id === id ? order : item)));
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Orders</h1>
          <p>Customer orders placed from the storefront</p>
        </div>
      </header>

      {error && (
        <div className="admin-error-banner">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <p className="admin-muted">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="admin-muted">No orders yet.</p>
      ) : (
        <div className="admin-orders-list">
          {orders.map((order) => (
            <article key={order.id} className="admin-order-card">
              <div className="admin-order-top">
                <div>
                  <strong>{order.orderNumber}</strong>
                  <p>
                    {order.user?.name || "Customer"} • {order.user?.email || ""}
                  </p>
                </div>
                <select
                  value={order.status}
                  disabled={savingId === order.id}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <ul>
                {order.items?.map((item, index) => (
                  <li key={`${order.id}-${index}`}>
                    {item.name} × {item.quantity}
                    {item.size || item.color
                      ? ` (${[item.color, item.size].filter(Boolean).join(", ")})`
                      : ""}
                  </li>
                ))}
              </ul>
              <div className="admin-order-meta">
                <span>{formatPrice(order.total)} • COD</span>
                <span>{order.shipping?.phone}</span>
                <span>{order.shipping?.address}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
