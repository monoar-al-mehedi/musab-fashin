import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { formatPrice } from "../utils/formatPrice";
import "../styles/components/ProductCard.css";

function getGallery(product) {
  const main = product.image ? [product.image] : [];
  const extras = Array.isArray(product.images)
    ? product.images.filter((img) => img && img !== product.image)
    : [];
  return [...main, ...extras];
}

function ProductCard({ product }) {
  const navigate = useNavigate();
  const gallery = useMemo(() => getGallery(product), [product]);
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const canSlide = gallery.length > 1;

  useEffect(() => {
    setIndex(0);
    setHovering(false);
  }, [product.id]);

  useEffect(() => {
    if (!canSlide || !hovering) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setIndex(1);
      return undefined;
    }

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % gallery.length);
    }, 3200);

    return () => clearInterval(timer);
  }, [canSlide, hovering, gallery.length]);

  function handleEnter() {
    if (!canSlide) return;
    setHovering(true);
    setIndex((current) => (current + 1) % gallery.length);
  }

  function handleLeave() {
    setHovering(false);
    setIndex(0);
  }

  return (
    <article
      className="product-card"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <div className="product-card-image-wrap">
        <div
          className="product-card-slides"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {gallery.map((src, i) => (
            <img
              key={`${product.id}-${i}`}
              src={src}
              alt={i === 0 ? product.name : `${product.name} view ${i + 1}`}
              loading="lazy"
            />
          ))}
        </div>
        {!product.inStock && (
          <span className="out-of-stock-badge">Out of stock</span>
        )}
        {canSlide && (
          <div className="product-card-dots" aria-hidden="true">
            {gallery.map((_, i) => (
              <span key={i} className={i === index ? "is-active" : ""} />
            ))}
          </div>
        )}
      </div>
      <div className="product-card-body">
        <h3>{product.name}</h3>
        <p className="product-card-price">{formatPrice(product.price)}</p>
        <button
          type="button"
          className="product-add-btn"
          onClick={() => navigate(`/product/${product.id}`)}
          aria-label={`View details for ${product.name}`}
        >
          <Plus size={18} />
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
