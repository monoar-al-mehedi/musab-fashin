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
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 55000);

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        "Request timed out. Try smaller images (under 1 MB each) and save again.",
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
        "Images are too large for upload. Use smaller photos or fewer gallery images.",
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
    return adminFetch("/api/auth/me");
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
};
