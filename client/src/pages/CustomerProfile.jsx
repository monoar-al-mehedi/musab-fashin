import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { customerAuthApi } from "../utils/customerAuth";
import { formatPrice } from "../utils/formatPrice";
import "../styles/pages/CustomerProfile.css";

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&q=80";

function formatMemberSince(value) {
  if (!value) return "New member";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function CustomerProfile() {
  const { user, loading, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    avatar: "",
    phone: "",
    address: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setFormData({
      name: user.name || "",
      email: user.email || "",
      avatar: user.avatar || "",
      phone: user.phone || "",
      address: user.address || "",
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setOrdersLoading(true);
    customerAuthApi
      .getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, [user]);

  if (loading) {
    return (
      <section className="customer-profile-page">
        <p>Loading account...</p>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: "/profile" }} replace />;
  }

  const avatarSrc = (isEditing ? formData.avatar : user.avatar) || DEFAULT_AVATAR;

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, avatar: reader.result }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage("");
    setErrorMessage("");
    setSaving(true);

    try {
      await updateProfile({
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        avatar: formData.avatar,
      });
      setIsEditing(false);
      setStatusMessage("Profile updated successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  function startEditing() {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      avatar: user.avatar || "",
      phone: user.phone || "",
      address: user.address || "",
    });
    setStatusMessage("");
    setErrorMessage("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      avatar: user.avatar || "",
      phone: user.phone || "",
      address: user.address || "",
    });
    setIsEditing(false);
    setErrorMessage("");
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <section className="customer-profile-page">
      <div className="profile-grid">
        <aside className="profile-card">
          <div className="profile-header">
            <img src={avatarSrc} alt="Profile avatar" className="profile-avatar" />
            <h1>{user.name}</h1>
            <p>
              Manage your account details, shipping information, and order
              history.
            </p>
          </div>

          <div className="profile-meta">
            <div className="profile-meta-item">
              <span>Member Since</span>
              <p>{formatMemberSince(user.memberSince || user.createdAt)}</p>
            </div>
            <div className="profile-meta-item">
              <span>Email</span>
              <p>{user.email}</p>
            </div>
            <div className="profile-meta-item">
              <span>Phone</span>
              <p>{user.phone || "Not added"}</p>
            </div>
            <div className="profile-meta-item">
              <span>Address</span>
              <p>{user.address || "Not added"}</p>
            </div>
          </div>
        </aside>

        <section className="account-card">
          <h2>Account Details</h2>
          {statusMessage && <p className="success-message">{statusMessage}</p>}
          {errorMessage && <p className="error-message">{errorMessage}</p>}

          {isEditing ? (
            <form className="profile-form" onSubmit={handleSubmit}>
              <div className="profile-photo-upload">
                <label htmlFor="avatar">Profile Picture</label>
                <input
                  id="avatar"
                  name="avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
                {formData.avatar && (
                  <img
                    src={formData.avatar}
                    alt="Avatar preview"
                    className="avatar-preview"
                  />
                )}
              </div>
              <div className="profile-field">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="profile-field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  disabled
                />
              </div>
              <div className="profile-field">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="profile-field">
                <label htmlFor="address">Shipping Address</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-actions">
                <button type="submit" className="action-button" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  className="action-button secondary"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="account-details">
                <div className="account-detail">
                  <span>Full Name</span>
                  <p>{user.name}</p>
                </div>
                <div className="account-detail">
                  <span>Email Address</span>
                  <p>{user.email}</p>
                </div>
                <div className="account-detail">
                  <span>Username</span>
                  <p>{user.username || "—"}</p>
                </div>
                <div className="account-detail">
                  <span>Phone Number</span>
                  <p>{user.phone || "Not added"}</p>
                </div>
                <div className="account-detail">
                  <span>Shipping Address</span>
                  <p>{user.address || "Not added"}</p>
                </div>
              </div>

              <div className="account-actions">
                <button
                  type="button"
                  className="action-button"
                  onClick={startEditing}
                >
                  Edit Profile
                </button>
                <button
                  type="button"
                  className="action-button secondary"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </section>

        <section className="orders-card">
          <h2>Recent Orders</h2>
          {ordersLoading ? (
            <p className="order-empty">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="order-empty">No orders yet. Your placed orders will show here.</p>
          ) : (
            <div className="order-list">
              {orders.map((order) => (
                <article key={order.id} className="order-item">
                  <div className="order-item-header">
                    <strong>{order.orderNumber}</strong>
                    <span className={`order-status status-${order.status}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="order-item-meta">
                    <p>
                      {new Date(order.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p>
                      {order.items?.length || 0} items • {formatPrice(order.total)}
                    </p>
                    <p>{order.shipping?.address}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

export default CustomerProfile;
