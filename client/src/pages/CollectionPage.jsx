import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import ProductCard from "../components/ProductCard";
import { getCategoryLabel, isCollectionProduct } from "../constants/collections";
import { fetchProducts } from "../utils/api";
import "../styles/pages/CollectionPage.css";

function getGroupForSlug(collection, slug) {
  return collection.groups?.find((group) =>
    group.children.some((child) => child.slug === slug),
  );
}

function CollectionPage({ collection }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openGroups, setOpenGroups] = useState(() =>
    Object.fromEntries((collection.groups || []).map((group) => [group.slug, true])),
  );

  const isDepartment = collection.layout === "department";
  const activeSub = searchParams.get("sub") || (isDepartment ? "" : collection.categories[0].slug);

  useEffect(() => {
    fetch(`/api/banners/${collection.key}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setBanner(data))
      .catch(() => setBanner(null));
  }, [collection.key]);

  useEffect(() => {
    fetchProducts()
      .then((data) => setProducts(data.filter((p) => isCollectionProduct(p, collection))))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [collection]);

  const filteredProducts = useMemo(() => {
    if (!activeSub) return products;
    const group = collection.groups?.find((item) => item.slug === activeSub);
    if (group) {
      const slugs = group.children.map((child) => child.slug);
      return products.filter((product) => slugs.includes(product.subCategory));
    }
    return products.filter((product) => product.subCategory === activeSub);
  }, [products, activeSub, collection.groups]);

  const newArrivals = useMemo(() => [...products].slice(-8).reverse(), [products]);
  const trending = useMemo(
    () => [...products].sort((a, b) => (b.price || 0) - (a.price || 0)).slice(0, 8),
    [products],
  );

  function selectCategory(slug) {
    if (!slug) {
      setSearchParams({});
      return;
    }
    setSearchParams({ sub: slug });
  }

  function toggleGroup(slug) {
    setOpenGroups((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }

  const heading = activeSub
    ? getGroupForSlug(collection, activeSub)?.label ||
      collection.groups?.find((group) => group.slug === activeSub)?.label ||
      getCategoryLabel(collection, activeSub)
    : collection.label;

  return (
    <section className={`collection-page collection-page--${collection.key} ${isDepartment ? "department-page" : ""}`}>
      {banner?.image && (
        <div className="collection-banner">
          <img
            src={banner.image}
            alt={banner.alt || `${collection.label} banner`}
            className="collection-banner-image"
          />
        </div>
      )}

      <div className="collection-layout">
        <aside className="collection-sidebar">
          <p className="collection-sidebar-label">{collection.sidebarTitle}</p>
          <h1>{isDepartment ? `${collection.label}:` : "Shop by Category"}</h1>

          {isDepartment && collection.groups ? (
            <nav className="department-nav" aria-label={`${collection.label} categories`}>
              <button
                type="button"
                className={!activeSub ? "department-all-btn active" : "department-all-btn"}
                onClick={() => selectCategory("")}
              >
                All {collection.label}
              </button>

              {collection.groups.map((group) => (
                <div key={group.slug} className="department-group">
                  <div className="department-group-row">
                    <button
                      type="button"
                      className={
                        activeSub === group.slug
                          ? "department-group-btn active"
                          : "department-group-btn"
                      }
                      onClick={() => selectCategory(group.slug)}
                    >
                      {group.label}
                    </button>
                    <button
                      type="button"
                      className={`department-group-toggle ${openGroups[group.slug] ? "open" : ""}`}
                      onClick={() => toggleGroup(group.slug)}
                      aria-label={`Toggle ${group.label}`}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  {openGroups[group.slug] && (
                    <ul className="department-child-list">
                      {group.children.map((child) => (
                        <li key={child.slug}>
                          <button
                            type="button"
                            className={
                              activeSub === child.slug
                                ? "department-child-btn active"
                                : "department-child-btn"
                            }
                            onClick={() => selectCategory(child.slug)}
                          >
                            {child.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
          ) : (
            <ul className="collection-category-list">
              {collection.categories.map((category) => (
                <li key={category.slug}>
                  <button
                    type="button"
                    className={
                      activeSub === category.slug
                        ? "collection-category-btn active"
                        : "collection-category-btn"
                    }
                    onClick={() => selectCategory(category.slug)}
                  >
                    {category.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <div className="collection-products-panel">
          {isDepartment && (
            <nav className="department-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to={collection.path}>{collection.label}</Link>
              {activeSub && (
                <>
                  <span>/</span>
                  <span>{heading}</span>
                </>
              )}
            </nav>
          )}

          {isDepartment && !activeSub ? (
            <>
              <header className="department-hero-copy">
                <p>{collection.eyebrow}</p>
                <h2>{collection.label}</h2>
              </header>

              <DepartmentSection
                title="New Arrivals"
                products={newArrivals}
                loading={loading}
                emptyText="New arrivals will appear here."
              />
              <DepartmentSection
                title="Trending Styles"
                products={trending}
                loading={loading}
                emptyText="Trending styles will appear here."
              />

              {(collection.groups || []).map((group) => {
                const slugs = group.children.map((child) => child.slug);
                const groupProducts = products.filter((product) =>
                  slugs.includes(product.subCategory),
                );
                if (!groupProducts.length) return null;
                return (
                  <DepartmentSection
                    key={group.slug}
                    title={group.label}
                    products={groupProducts}
                    loading={loading}
                    onViewAll={() => selectCategory(group.slug)}
                  />
                );
              })}
            </>
          ) : (
            <>
              <header className="collection-products-header">
                <div>
                  <p className="collection-products-eyebrow">{collection.eyebrow}</p>
                  <h2>{heading}</h2>
                </div>
                <span className="collection-products-count">
                  {loading ? "..." : `${filteredProducts.length} product(s)`}
                </span>
              </header>

              {loading ? (
                <p className="collection-status">Loading products...</p>
              ) : filteredProducts.length === 0 ? (
                <p className="collection-status">No products found in this category.</p>
              ) : (
                <div className="collection-product-grid">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function DepartmentSection({ title, products, loading, emptyText, onViewAll }) {
  return (
    <section className="department-section">
      <header className="department-section-header">
        <h3>{title}</h3>
        {onViewAll && (
          <button type="button" className="department-view-all" onClick={onViewAll}>
            View all
          </button>
        )}
      </header>
      {loading ? (
        <p className="collection-status">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="collection-status">{emptyText}</p>
      ) : (
        <div className="collection-product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export default CollectionPage;
