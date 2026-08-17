import { Search } from "lucide-react";
import {
  COLOR_OPTIONS,
  PRODUCT_TYPES,
  SIZES,
  MIN_PRICE,
  MAX_PRICE,
} from "../constants/shopFilters";
import { formatPrice } from "../utils/formatPrice";
import "../styles/components/ShopFilters.css";

function ShopFilters({ filters, onChange }) {
  function toggleArray(key, value) {
    const current = filters[key];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: updated });
  }

  function handlePriceChange(type, value) {
    const num = Number(value);
    if (type === "min") {
      onChange({ ...filters, minPrice: Math.min(num, filters.maxPrice - 1) });
    } else {
      onChange({ ...filters, maxPrice: Math.max(num, filters.minPrice + 1) });
    }
  }

  function clearFilters() {
    onChange({
      search: "",
      minPrice: MIN_PRICE,
      maxPrice: MAX_PRICE,
      availability: [],
      types: [],
      sizes: [],
      colors: [],
    });
  }

  const rangePercent = {
    min: ((filters.minPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100,
    max: ((filters.maxPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100,
  };

  return (
    <aside className="shop-filters">
      <div className="filters-header">
        <h2 className="filters-title">Filter by</h2>
        <button type="button" className="clear-filters-btn" onClick={clearFilters}>
          Clear
        </button>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="search">
          Search
        </label>
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            id="search"
            type="text"
            placeholder="Search products..."
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
          />
        </div>
      </div>

      <div className="filter-group">
        <label className="filter-label">Filter by price</label>
        <p className="price-range-label">
          {formatPrice(filters.minPrice)} — {formatPrice(filters.maxPrice)}
        </p>
        <div
          className="price-sliders"
          style={{
            "--range-min": `${rangePercent.min}%`,
            "--range-max": `${rangePercent.max}%`,
          }}
        >
          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            value={filters.minPrice}
            onChange={(e) => handlePriceChange("min", e.target.value)}
            className="price-slider price-slider-min"
          />
          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            value={filters.maxPrice}
            onChange={(e) => handlePriceChange("max", e.target.value)}
            className="price-slider price-slider-max"
          />
        </div>
        <div className="price-bounds">
          <span>{formatPrice(MIN_PRICE)}</span>
          <span>{formatPrice(MAX_PRICE)}</span>
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Availability</span>
        <label className="checkbox-filter">
          <input
            type="checkbox"
            checked={filters.availability.includes("inStock")}
            onChange={() => toggleArray("availability", "inStock")}
          />
          <span className="checkbox-custom" />
          In stock
        </label>
        <label className="checkbox-filter">
          <input
            type="checkbox"
            checked={filters.availability.includes("outOfStock")}
            onChange={() => toggleArray("availability", "outOfStock")}
          />
          <span className="checkbox-custom" />
          Out of stock
        </label>
      </div>

      <div className="filter-group">
        <span className="filter-label">Product type</span>
        <div className="filter-chips">
          {PRODUCT_TYPES.map((type) => (
            <label key={type} className="chip-filter">
              <input
                type="checkbox"
                checked={filters.types.includes(type)}
                onChange={() => toggleArray("types", type)}
              />
              <span className="chip">{type}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Size</span>
        <div className="size-filters">
          {SIZES.map((size) => (
            <label key={size} className="size-filter">
              <input
                type="checkbox"
                checked={filters.sizes.includes(size)}
                onChange={() => toggleArray("sizes", size)}
              />
              <span className="size-chip">{size}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Color</span>
        <div className="color-filters">
          {COLOR_OPTIONS.map((color) => (
            <label key={color.name} className="color-filter" title={color.name}>
              <input
                type="checkbox"
                checked={filters.colors.includes(color.name)}
                onChange={() => toggleArray("colors", color.name)}
              />
              <span
                className={`color-swatch ${color.name === "White" ? "color-swatch-light" : ""}`}
                style={{ backgroundColor: color.hex }}
              />
              <span className="color-name">{color.name}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default ShopFilters;
