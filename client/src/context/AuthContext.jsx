import { createContext, useContext, useEffect, useState } from "react";
import {
  clearCustomerToken,
  customerAuthApi,
  getCustomerToken,
  setCustomerToken,
} from "../utils/customerAuth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) {
      setLoading(false);
      return;
    }

    customerAuthApi
      .getMe()
      .then(({ user: nextUser }) => setUser(nextUser))
      .catch(() => {
        clearCustomerToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { token, user: nextUser } = await customerAuthApi.login(email, password);
    setCustomerToken(token);
    setUser(nextUser);
    return nextUser;
  }

  async function register(payload) {
    const { token, user: nextUser } = await customerAuthApi.register(payload);
    setCustomerToken(token);
    setUser(nextUser);
    return nextUser;
  }

  async function updateProfile(payload) {
    const { user: nextUser } = await customerAuthApi.updateMe(payload);
    setUser(nextUser);
    return nextUser;
  }

  function logout() {
    clearCustomerToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
