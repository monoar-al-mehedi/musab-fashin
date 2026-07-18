import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { isCollectionProduct } from "../constants/collections";
import "../styles/components/CollectionMegaMenu.css";

function CollectionMegaMenu({ collection, onClose }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(collection.categories[0].slug);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) =>
        data.map((product) => ({
          ...product,
          id: product.id || product._id,
        })),
      )
      .then((data) => setProducts(data.filter((p) => isCollectionProduct(p, collection))))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [collection]);

  const categoryProducts = products.filter(
    (product) => product.subCategory === activeCategory,
  );

  return (
    <div className="collection-mega-menu" onMouseLeave={onClose}>
      <div className="collection-mega-menu-inner">
        <aside className="collection-mega-sidebar">
          <p className="collection-mega-sidebar-title">{collection.label} Categories</p>
          <ul>
            {collection.categories.map((category) => (
              <li key={category.slug}>
                <button
                  type="button"
                  className={
                    activeCategory === category.slug
                      ? "collection-mega-category active"
                      : "collection-mega-category"
                  }
                  onMouseEnter={() => setActiveCategory(category.slug)}
                  onFocus={() => setActiveCategory(category.slug)}
                  onClick={() => setActiveCategory(category.slug)}
                >
                  {category.label}
                </button>
              </li>
            ))}
          </ul>
          <Link
            to={`${collection.path}?sub=${activeCategory}`}
            className="collection-mega-view-all"
          >
            View all {collection.label}
          </Link>
        </aside>

        <section className="collection-mega-products">
          <div className="collection-mega-products-header">
            <h3 key={activeCategory}>{collection.categories.find((cat) => cat.slug === activeCategory)?.label}</h3>
            <Link to={`${collection.path}?sub=${activeCategory}`}>Shop this category</Link>
          </div>

          {loading ? (
            <p className="collection-mega-status">Loading products...</p>
          ) : categoryProducts.length === 0 ? (
            <p className="collection-mega-status">No products in this category yet.</p>
          ) : (
            <div className="collection-mega-product-grid" key={activeCategory}>
              {categoryProducts.slice(0, 4).map((product, index) => (
                <Link
                  key={product.id}
                  to={`${collection.path}?sub=${activeCategory}`}
                  className="collection-mega-product-card"
                  style={{ "--card-delay": `${index * 0.07}s` }}
                >
                  <div className="collection-mega-product-image">
                    <img src={product.image} alt={product.name} />
                  </div>
                  <div className="collection-mega-product-info">
                    <strong>{product.name}</strong>
                    <span>${product.price.toFixed(2)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CollectionMegaMenu;
