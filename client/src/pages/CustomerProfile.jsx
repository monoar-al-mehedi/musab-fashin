import { useState, useEffect } from "react";
import "../styles/pages/CustomerProfile.css";

const orders = [
  {
    id: "MSB-2101",
    date: "June 12, 2026",
    total: "$249.00",
    status: "Delivered",
    items: 3,
  },
  {
    id: "MSB-2047",
    date: "May 29, 2026",
    total: "$132.50",
    status: "Processing",
    items: 2,
  },
  {
    id: "MSB-1998",
    date: "April 18, 2026",
    total: "$85.90",
    status: "Shipped",
    items: 1,
  },
];

function CustomerProfile() {
  const [user, setUser] = useState({
    id: "replace-with-user-id",
    name: "Aisha Ahmed",
    email: "aisha.ahmed@example.com",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&q=80",
    phone: "+1 (555) 321-8901",
    address: "221B Style Street, Fashion City, CA 90210",
    memberSince: "March 2023",
  });
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    phone: user.phone,
    address: user.address,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const userIdKey = "musab-fashion-user-id";

  useEffect(() => {
    async function initProfile() {
      const storedId = localStorage.getItem(userIdKey);
      const defaultUser = {
        name: "Aisha Ahmed",
        email: "aisha.ahmed@example.com",
        avatar:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&q=80",
        phone: "+1 (555) 321-8901",
        address: "221B Style Street, Fashion City, CA 90210",
        password: "password123",
      };

      if (storedId) {
        try {
          const res = await fetch(`/api/users/${storedId}`);
          if (res.ok) {
            const data = await res.json();
            setUser((prev) => ({ ...prev, ...data }));
            setFormData({
              name: data.name,
              email: data.email,
              avatar: data.avatar || data.avatar,
              phone: data.phone || "",
              address: data.address || "",
            });
            setLoading(false);
            return;
          }
        } catch (err) {
          console.warn("Unable to load saved profile", err);
        }
      }

      try {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(defaultUser),
        });

        if (res.ok) {
          const result = await res.json();
          const created = result.user;
          localStorage.setItem(userIdKey, created.id);
          setUser((prev) => ({ ...prev, ...created }));
          setFormData({
            name: created.name,
            email: created.email,
            avatar: created.avatar,
            phone: created.phone || "",
            address: created.address || "",
          });
          setLoading(false);
          return;
        }

        if (res.status === 409) {
          const usersRes = await fetch("/api/users");
          if (usersRes.ok) {
            const users = await usersRes.json();
            const existing = users.find((u) => u.email === defaultUser.email);
            if (existing) {
              const id = existing._id || existing.id;
              localStorage.setItem(userIdKey, id);
              setUser((prev) => ({ ...prev, ...existing }));
              setFormData({
                name: existing.name,
                email: existing.email,
                avatar: existing.avatar || defaultUser.avatar,
                phone: existing.phone || "",
                address: existing.address || "",
              });
            }
          }
        }
      } catch (err) {
        console.error("Profile initialization failed", err);
      }

      setLoading(false);
    }

    initProfile();
  }, []);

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

    if (!user.id || user.id === "replace-with-user-id") {
      const createData = {
        ...formData,
        password: "password123",
      };

      try {
        const createResponse = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createData),
        });

        if (!createResponse.ok) {
          const data = await createResponse.json();
          throw new Error(data.error || "Unable to save profile");
        }

        const createdResult = await createResponse.json();
        const createdUser = createdResult.user;
        localStorage.setItem(userIdKey, createdUser.id);
        setUser((prev) => ({ ...prev, ...createdUser }));
        setIsEditing(false);
        setStatusMessage("Profile saved and synced to backend.");
        return;
      } catch (error) {
        setErrorMessage(error.message || "Failed to save profile.");
        return;
      }
    }

    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Unable to update profile");
      }

      const updatedUser = await response.json();
      setUser((prev) => ({ ...prev, ...updatedUser }));
      setIsEditing(false);
      setStatusMessage("Profile updated successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Failed to save profile.");
    }
  }

  function startEditing() {
    setFormData({
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      phone: user.phone,
      address: user.address,
    });
    setStatusMessage("");
    setErrorMessage("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setFormData({
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      phone: user.phone,
      address: user.address,
    });
    setIsEditing(false);
    setErrorMessage("");
  }

  return (
    <section className="customer-profile-page">
      <div className="profile-grid">
        <aside className="profile-card">
          <div className="profile-header">
            <img
              src={isEditing ? formData.avatar || user.avatar : user.avatar}
              alt="Profile avatar"
              className="profile-avatar"
            />
            <h1>{user.name}</h1>
            <p>
              Manage your account details, shipping information, and order
              history.
            </p>
          </div>

          <div className="profile-meta">
            <div className="profile-meta-item">
              <span>Member Since</span>
              <p>{user.memberSince}</p>
            </div>
            <div className="profile-meta-item">
              <span>Email</span>
              <p>{user.email}</p>
            </div>
            <div className="profile-meta-item">
              <span>Phone</span>
              <p>{user.phone}</p>
            </div>
            <div className="profile-meta-item">
              <span>Address</span>
              <p>{user.address}</p>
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
                  onChange={handleChange}
                  required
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
                  required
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
                  required
                />
              </div>

              <div className="profile-actions">
                <button type="submit" className="action-button">
                  Save Changes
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
                  <span>Phone Number</span>
                  <p>{user.phone}</p>
                </div>
                <div className="account-detail">
                  <span>Shipping Address</span>
                  <p>{user.address}</p>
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
                <button type="button" className="action-button">
                  Change Password
                </button>
              </div>
            </>
          )}
        </section>

        <section className="orders-card">
          <h2>Recent Orders</h2>
          <div className="order-list">
            {orders.map((order) => (
              <article key={order.id} className="order-item">
                <div className="order-item-header">
                  <strong>{order.id}</strong>
                  <span className="order-status">{order.status}</span>
                </div>
                <div className="order-item-meta">
                  <p>{order.date}</p>
                  <p>
                    {order.items} items • {order.total}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

export default CustomerProfile;
