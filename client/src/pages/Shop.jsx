import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import ShopFilters from "../components/ShopFilters";
import ProductCard from "../components/ProductCard";
import { MIN_PRICE, MAX_PRICE } from "../constants/shopFilters";
import "../styles/pages/Shop.css";

const defaultFilters = {
  search: "",
  minPrice: MIN_PRICE,
  maxPrice: MAX_PRICE,
  availability: [],
  types: [],
  sizes: [],
  colors: [],
};

const CATEGORY_TYPE_MAP = {
  men: "Man",
  women: "Women",
  kids: "Kids",
  footwear: "Footwear",
  accessories: "Accessories",
};

const CATEGORY_LABELS = {
  men: "Men",
  women: "Women",
  kids: "Kids",
  footwear: "Footwear",
  accessories: "Accessories",
};

function getFiltersForCategory(category) {
  const type = CATEGORY_TYPE_MAP[category?.toLowerCase()];
  if (!type) return defaultFilters;

  return {
    ...defaultFilters,
    types: [type],
  };
}

function filterProducts(products, filters) {
  return products.filter((product) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !product.name.toLowerCase().includes(q) &&
        !product.type.toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    if (product.price < filters.minPrice || product.price > filters.maxPrice) {
      return false;
    }

    if (filters.availability.length > 0) {
      const inStockMatch =
        filters.availability.includes("inStock") && product.inStock;
      const outStockMatch =
        filters.availability.includes("outOfStock") && !product.inStock;
      if (!inStockMatch && !outStockMatch) return false;
    }

    if (filters.types.length > 0 && !filters.types.includes(product.type)) {
      return false;
    }

    if (
      filters.sizes.length > 0 &&
      !product.sizes.some((s) => filters.sizes.includes(s))
    ) {
      return false;
    }

    if (
      filters.colors.length > 0 &&
      !product.colors.some((c) => filters.colors.includes(c))
    ) {
      return false;
    }

    return true;
  });
}

function Shop() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(() => getFiltersForCategory(category));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilters(getFiltersForCategory(category));
  }, [category]);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((products) =>
        products.map((product) => ({
          ...product,
          id: product.id || product._id,
        })),
      )
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(
    () => filterProducts(products, filters),
    [products, filters],
  );

  const pageTitle = category
    ? CATEGORY_LABELS[category.toLowerCase()] || "Our Products"
    : "Our Products";

  return (
    <section className="shop-page">
      <button
        type="button"
        className="mobile-filter-toggle"
        onClick={() => setFiltersOpen(true)}
      >
        <SlidersHorizontal size={18} />
        Filters
      </button>

      {filtersOpen && (
        <div
          className="filters-overlay open"
          onClick={() => setFiltersOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="shop-layout">
        <div className={`shop-filters-wrap ${filtersOpen ? "open" : ""}`}>
          <ShopFilters filters={filters} onChange={setFilters} />
          <button
            type="button"
            className="mobile-filter-close"
            onClick={() => setFiltersOpen(false)}
          >
            Apply Filters
          </button>
        </div>

        <div className="shop-products">
          <div className="shop-products-header">
            <h1 className="shop-heading">{pageTitle}</h1>
            {!loading && (
              <span className="shop-result-count">
                {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {loading ? (
            <p className="shop-status">Loading products...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="shop-status">No products match your filters.</p>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Shop;
