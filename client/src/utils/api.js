export async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }

  return data;
}

export async function fetchProducts() {
  const data = await fetchJson("/api/products");
  if (!Array.isArray(data)) return [];

  return data.map((product) => ({
    ...product,
    id: product.id || product._id,
  }));
}
