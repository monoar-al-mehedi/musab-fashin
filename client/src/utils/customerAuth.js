const TOKEN_KEY = "musab-customer-token";

export function getCustomerToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setCustomerToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearCustomerToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function customerFetch(url, options = {}) {
  const token = getCustomerToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export const customerAuthApi = {
  register(payload) {
    return customerFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  login(email, password) {
    return customerFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  getMe() {
    return customerFetch("/api/auth/me");
  },

  updateMe(payload) {
    return customerFetch("/api/auth/me", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  placeOrder(payload) {
    return customerFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getMyOrders() {
    return customerFetch("/api/orders/mine");
  },

  forgotPassword(email) {
    return customerFetch("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(payload) {
    return customerFetch("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
