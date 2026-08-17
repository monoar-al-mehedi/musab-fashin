import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, LogOut, Store, Plus, Image, LayoutGrid, Film, ClipboardList } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import "../styles/AdminLayout.css";

const STOREFRONT_URL = import.meta.env.VITE_STOREFRONT_URL || "http://localhost:5173";

function AdminLayout() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src="/logo.png?v=2" alt="Musab Fashion" className="admin-brand-logo" />
          <div>
            <strong>Admin Panel</strong>
            <span>Product Management</span>
          </div>
        </div>

        <nav className="admin-nav">
          <NavLink to="/dashboard" className="admin-nav-link">
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
          <NavLink to="/products" className="admin-nav-link">
            <Package size={18} />
            Products
          </NavLink>
          <NavLink to="/products/new" className="admin-nav-link">
            <Plus size={18} />
            Add Product
          </NavLink>
          <NavLink to="/banners" className="admin-nav-link">
            <Image size={18} />
            Banners
          </NavLink>
          <NavLink to="/home-sliders" className="admin-nav-link">
            <LayoutGrid size={18} />
            Home Sliders
          </NavLink>
          <NavLink to="/home-video" className="admin-nav-link">
            <Film size={18} />
            Home Video
          </NavLink>
          <NavLink to="/orders" className="admin-nav-link">
            <ClipboardList size={18} />
            Orders
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <a
            href={STOREFRONT_URL}
            className="admin-nav-link"
            target="_blank"
            rel="noreferrer"
          >
            <Store size={18} />
            View Store
          </a>
          <button type="button" className="admin-nav-link admin-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
          <p className="admin-user-email">{user?.email}</p>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
