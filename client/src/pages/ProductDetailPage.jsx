import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  MapPin,
  Ruler,
  Facebook,
  MessageCircle,
  Share2,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import "../styles/pages/ProductDetailPage.css";
function getProductCode(product) {
  const id = String(product.id || product._id || "");
  return id.slice(-6).toUpperCase() || "000000";
}

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [imageIndex, setImageIndex] = useState(0);
  const [readMore, setReadMore] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");

    fetch(`/api/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Product not found");
        return res.json();
      })
      .then((data) => {
        const normalized = { ...data, id: data.id || data._id };
        setProduct(normalized);
        setSelectedColor(normalized.colors?.[0] || "");
        setSelectedSize(normalized.sizes?.[0] || "");
        setImageIndex(0);
        setReadMore(false);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const main = product.image ? [product.image] : [];
    const extras = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
    return [...main, ...extras.filter((img) => img !== product.image)];
  }, [product]);

  useEffect(() => {
    setImageIndex(0);
  }, [galleryImages.length, id]);

  if (loading) {
    return (
      <section className="product-detail-page-wrap">
        <p className="product-detail-status">Loading product...</p>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="product-detail-page-wrap">
        <p className="product-detail-status">{error || "Product not found"}</p>
        <button type="button" className="product-detail-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Go back
        </button>
      </section>
    );
  }

  const productCode = getProductCode(product);
  const details = product.details || "";
  const isLongDetails = details.length > 180;
  const visibleDetails =
    readMore || !isLongDetails ? details : `${details.slice(0, 180).trim()}...`;

  function prevImage() {
    setImageIndex((i) => (i === 0 ? galleryImages.length - 1 : i - 1));
  }

  function nextImage() {
    setImageIndex((i) => (i === galleryImages.length - 1 ? 0 : i + 1));
  }

  function handleAddToCart() {
    if (!product.inStock) return;
    addToCart({
      ...product,
      selectedColor,
      selectedSize,
    });
  }

  return (
    <section className="product-detail-page-wrap">
      <div className="product-detail-page-inner">
        <button type="button" className="product-detail-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>

        <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>{product.name}</span>
        </nav>

        <div className="product-detail-layout">
          <section className="product-detail-gallery">
            <div className="product-detail-gallery-stage">
              <span className="product-detail-badge">Premium</span>

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    className="product-detail-nav product-detail-nav-prev"
                    onClick={prevImage}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    className="product-detail-nav product-detail-nav-next"
                    onClick={nextImage}
                    aria-label="Next image"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}

              <img
                key={galleryImages[imageIndex]}
                src={galleryImages[imageIndex]}
                alt={`${product.name} - image ${imageIndex + 1}`}
                className="product-detail-main-image"
                width={520}
                height={659}
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="product-detail-thumbnails" aria-label="Product image gallery">
                {galleryImages.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    className={
                      index === imageIndex
                        ? "product-detail-thumb active"
                        : "product-detail-thumb"
                    }
                    onClick={() => setImageIndex(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-current={index === imageIndex ? "true" : undefined}
                  >
                    <img src={src} alt={`${product.name} thumbnail ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="product-detail-gallery-footer">
              <span className="product-detail-counter">
                {imageIndex + 1} / {galleryImages.length}
              </span>
              <div className="product-detail-progress">
                <span
                  className="product-detail-progress-fill"
                  style={{ width: `${((imageIndex + 1) / galleryImages.length) * 100}%` }}
                />
              </div>
            </div>
          </section>

          <section className="product-detail-info">
            <h1>{product.name}</h1>
            <p className="product-detail-code">Product Code: {productCode}</p>
            <p className="product-detail-price">${product.price.toFixed(2)}</p>

            {product.colors?.length > 0 && (
              <div className="product-detail-option">
                <p className="product-detail-option-label">Color: {selectedColor || "—"}</p>
                <div className="product-detail-color-list">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={
                        selectedColor === color
                          ? "product-detail-color-btn active"
                          : "product-detail-color-btn"
                      }
                      onClick={() => setSelectedColor(color)}
                      aria-label={`Select color ${color}`}
                    >
                      <img src={product.image} alt={color} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="product-detail-option">
                <div className="product-detail-size-header">
                  <span>Select Size</span>
                  <button type="button" className="product-detail-size-guide">
                    <Ruler size={14} />
                    Size Guide
                  </button>
                </div>
                <div className="product-detail-size-list">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={
                        selectedSize === size
                          ? "product-detail-size-btn active"
                          : "product-detail-size-btn"
                      }
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="product-detail-actions">
              <button
                type="button"
                className="product-detail-add-btn"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingBag size={18} />
                {product.inStock ? "Add to bag" : "Out of stock"}
              </button>
              <Link to="/contact" className="product-detail-store-btn">
                <MapPin size={18} />
                Find in store
              </Link>
            </div>

            <div className="product-detail-share">
              <button type="button" aria-label="Share on Facebook">
                <Facebook size={16} />
              </button>
              <button type="button" aria-label="Share on Messenger">
                <MessageCircle size={16} />
              </button>
              <button type="button" aria-label="Share">
                <Share2 size={16} />
              </button>
            </div>

            {details && (
              <div className="product-detail-description">
                <p>{visibleDetails}</p>
                {isLongDetails && (
                  <button
                    type="button"
                    className="product-detail-read-more"
                    onClick={() => setReadMore((v) => !v)}
                  >
                    {readMore ? "Read less" : "Read more"}
                  </button>
                )}
              </div>
            )}

            {!product.inStock && (
              <p className="product-detail-stock-note">This item is currently unavailable.</p>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}

export default ProductDetailPage;
