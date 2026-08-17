import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { customerAuthApi } from "../utils/customerAuth";
import { formatPrice } from "../utils/formatPrice";
import "../styles/pages/Checkout.css";

function Checkout() {
  const { user, loading, updateProfile } = useAuth();
  const { items, totalPrice, clearCart, closeCart } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "Dhaka",
    note: "",
  });

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      phone: prev.phone || user.phone || "",
      address: prev.address || user.address || "",
    }));
  }, [user]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  if (loading) {
    return (
      <section className="checkout-page">
        <p>Loading checkout...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/register"
        replace
        state={{ from: "/checkout", checkout: true }}
      />
    );
  }

  if (!placedOrder && items.length === 0) {
    return (
      <section className="checkout-page">
        <div className="checkout-empty">
          <h1>Your cart is empty</h1>
          <p>Add products first, then place your order.</p>
          <Link to="/shop" className="checkout-primary-btn">
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handlePlaceOrder(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    closeCart();

    try {
      const { order } = await customerAuthApi.placeOrder({
        items: items.map((item) => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
          size: item.selectedSize || "",
          color: item.selectedColor || "",
        })),
        shipping: form,
      });

      await updateProfile({
        name: form.name,
        phone: form.phone,
        address: form.city ? `${form.address}, ${form.city}` : form.address,
      }).catch(() => {});

      clearCart();
      setPlacedOrder(order);
    } catch (err) {
      setError(err.message || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <section className="checkout-page">
        <div className="checkout-success">
          <p className="checkout-eyebrow">Order placed</p>
          <h1>Thank you, {placedOrder.shipping?.name || user.name}</h1>
          <p>
            Your order <strong>{placedOrder.orderNumber}</strong> has been
            received. Payment is cash on delivery.
          </p>
          <p className="checkout-success-total">
            Total: {formatPrice(placedOrder.total)}
          </p>
          <div className="checkout-success-actions">
            <button
              type="button"
              className="checkout-primary-btn"
              onClick={() => navigate("/profile")}
            >
              View orders
            </button>
            <Link to="/shop" className="checkout-secondary-btn">
              Continue shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <header className="checkout-header">
        <p className="checkout-eyebrow">Checkout</p>
        <h1>Place your order</h1>
        <p>Cash on delivery. We will confirm by phone after the order is placed.</p>
      </header>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <h2>Shipping details</h2>
          {error ? <p className="checkout-error">{error}</p> : null}

          <label>
            Full name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="01XXXXXXXXX"
              required
            />
          </label>
          <label>
            City
            <input name="city" value={form.city} onChange={handleChange} />
          </label>
          <label>
            Delivery address
            <textarea
              name="address"
              rows="3"
              value={form.address}
              onChange={handleChange}
              placeholder="House, road, area"
              required
            />
          </label>
          <label>
            Order note (optional)
            <textarea
              name="note"
              rows="2"
              value={form.note}
              onChange={handleChange}
              placeholder="Any delivery instruction"
            />
          </label>

          <div className="checkout-payment">
            <strong>Payment</strong>
            <p>Cash on delivery</p>
          </div>

          <button type="submit" className="checkout-primary-btn" disabled={submitting}>
            {submitting ? "Placing order..." : `Place order • ${formatPrice(totalPrice)}`}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>Order summary</h2>
          <ul>
            {items.map((item) => (
              <li key={item.lineId || item.id}>
                <img src={item.image} alt="" />
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    {[item.selectedColor, item.selectedSize].filter(Boolean).join(" / ") ||
                      "Standard"}
                    {" • "}
                    Qty {item.quantity}
                  </span>
                </div>
                <em>{formatPrice(item.price * item.quantity)}</em>
              </li>
            ))}
          </ul>
          <div className="checkout-summary-total">
            <span>{itemCount} items</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
