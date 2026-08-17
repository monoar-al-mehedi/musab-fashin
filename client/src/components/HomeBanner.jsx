import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Plus, X } from "lucide-react";
import { formatPrice } from "../utils/formatPrice";
import "../styles/components/HomeBanner.css";

function canHover() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

function hotspotPlacement(hotspot) {
  const side = hotspot.x >= 50 ? "right" : "left";
  const vertical = hotspot.y > 58 ? "up" : "down";
  return `hotspot-wrap--${side} hotspot-wrap--${vertical}`;
}

function HotspotProductCard({ product, onClose }) {
  const productId = product.id || product._id;

  return (
    <div className="hotspot-card">
      <button
        type="button"
        className="hotspot-card-close"
        onClick={onClose}
        aria-label="Close"
      >
        <X size={16} />
      </button>
      <div className="hotspot-card-image">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <div className="hotspot-card-image-fallback" />
        )}
      </div>
      <div className="hotspot-card-info">
        <h3>{product.name}</h3>
        <p className="hotspot-card-price">{formatPrice(product.price)}</p>
        {product.details ? (
          <p className="hotspot-card-details">{product.details}</p>
        ) : null}
        {productId ? (
          <Link to={`/product/${productId}`} className="hotspot-card-link">
            View product
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function HomeBanner({ data }) {
  const [activeHotspot, setActiveHotspot] = useState(null);
  const bannerRef = useRef(null);
  const videoRef = useRef(null);
  const runwayVideo = data?.video;
  const hotspots = Array.isArray(data?.hotspots) ? data.hotspots : [];

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        !e.target.closest(".hotspot-btn") &&
        !e.target.closest(".hotspot-card")
      ) {
        setActiveHotspot(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const playVideo = () => {
      const playPromise = video.play();
      if (playPromise) {
        playPromise.catch(() => {});
      }
    };

    playVideo();
    video.addEventListener("canplay", playVideo);
    return () => video.removeEventListener("canplay", playVideo);
  }, [runwayVideo?.src]);

  function openHotspot(id) {
    setActiveHotspot(id);
  }

  function closeHotspot() {
    setActiveHotspot(null);
  }

  function handleHotspotClick(event, id) {
    if (canHover()) return;
    event.preventDefault();
    setActiveHotspot((prev) => (prev === id ? null : id));
  }

  return (
    <section className="home-banner" ref={bannerRef}>
      <div className="banner-image-wrap">
        <img
          src={data.bannerImage}
          alt={data.bannerAlt}
          className="banner-image"
        />

        {hotspots.map((hotspot) => {
          const product = hotspot.product;
          if (!product?.name) return null;
          const isActive = activeHotspot === hotspot.id;

          return (
            <div
              key={hotspot.id}
              className={`hotspot-wrap ${hotspotPlacement(hotspot)} ${isActive ? "is-open" : ""}`}
              style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
              onMouseEnter={() => canHover() && openHotspot(hotspot.id)}
              onMouseLeave={() => canHover() && closeHotspot()}
            >
              <button
                type="button"
                className={`hotspot-btn ${isActive ? "active" : ""}`}
                onClick={(event) => handleHotspotClick(event, hotspot.id)}
                aria-label={`View ${product.name}`}
              >
                <Plus size={18} strokeWidth={2.5} />
              </button>

              {isActive && (
                <HotspotProductCard
                  product={product}
                  onClose={closeHotspot}
                />
              )}
            </div>
          );
        })}

        {runwayVideo?.src && (
          <div className="banner-video-section">
            <video
              key={runwayVideo.src}
              ref={videoRef}
              className="banner-video"
              src={runwayVideo.src}
              poster={runwayVideo.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label={runwayVideo.alt || "Banner video"}
            />
          </div>
        )}

        <div className="banner-overlay">
          <div className="banner-content">
            <span className="banner-tag">New Collection 2026</span>
            <h1>Elegance Redefined</h1>
            <p>Discover the latest trends in fashion</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeBanner;
