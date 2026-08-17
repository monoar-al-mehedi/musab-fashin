import { createContext, useContext, useEffect, useState } from "react";
import { adminApi, clearAdminToken, getAdminToken, setAdminToken } from "../api/adminApi";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setLoading(false);
      return;
    }

    adminApi
      .getMe()
      .then(({ user: adminUser }) => setUser(adminUser))
      .catch(() => {
        clearAdminToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { token, user: adminUser } = await adminApi.login(email, password);
    if (adminUser.role !== "admin") {
      throw new Error("Admin access required");
    }
    setAdminToken(token);
    setUser(adminUser);
    return adminUser;
  }

  function logout() {
    clearAdminToken();
    setUser(null);
  }

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout, isAdmin: !!user }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
}
