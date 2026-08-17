const TOKEN_KEY = "musab-admin-token";

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function adminFetch(url, options = {}) {
  const token = getAdminToken();
  const headers = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const timeoutMs = options.timeoutMs || 55000;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const { timeoutMs: _timeoutMs, ...fetchOptions } = options;

  let response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        "Request timed out. Try a smaller video (under 40 MB) and save again.",
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 413) {
      throw new Error(
        "File is too large for upload. Use a smaller video or image.",
      );
    }
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export const adminApi = {
  login(email, password) {
    return adminFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  getMe() {
    return adminFetch("/api/auth/admin/me");
  },

  getProducts() {
    return adminFetch("/api/products");
  },

  getProduct(id) {
    return adminFetch(`/api/products/${id}`);
  },

  createProduct(product) {
    return adminFetch("/api/products", {
      method: "POST",
      body: JSON.stringify(product),
    });
  },

  updateProduct(id, product) {
    return adminFetch(`/api/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(product),
    });
  },

  deleteProduct(id) {
    return adminFetch(`/api/products/${id}`, {
      method: "DELETE",
    });
  },

  getBanners() {
    return adminFetch("/api/banners");
  },

  getBanner(key) {
    return adminFetch(`/api/banners/${key}`);
  },

  updateBanner(key, payload) {
    return adminFetch(`/api/banners/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteBanner(key) {
    return adminFetch(`/api/banners/${key}`, {
      method: "DELETE",
    });
  },

  getHomeSliders() {
    return adminFetch("/api/home-sliders");
  },

  getHomeSliderCollection(collectionKey) {
    return adminFetch(`/api/home-sliders/${collectionKey}`);
  },

  updateHomeSliderItem(collectionKey, itemKey, payload) {
    return adminFetch(`/api/home-sliders/${collectionKey}/${itemKey}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteHomeSliderImage(collectionKey, itemKey) {
    return adminFetch(`/api/home-sliders/${collectionKey}/${itemKey}`, {
      method: "DELETE",
    });
  },

  getHomeVideo() {
    return adminFetch("/api/home/banner/video");
  },

  updateHomeVideo(formData) {
    return adminFetch("/api/home/banner/video", {
      method: "PUT",
      body: formData,
      timeoutMs: 120000,
    });
  },

  deleteHomeVideo() {
    return adminFetch("/api/home/banner/video", {
      method: "DELETE",
    });
  },

  getOrders() {
    return adminFetch("/api/orders");
  },

  updateOrderStatus(id, status) {
    return adminFetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};
