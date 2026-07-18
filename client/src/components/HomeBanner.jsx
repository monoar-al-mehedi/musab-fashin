import { useState, useEffect, useRef } from "react";
import { Plus, X } from "lucide-react";
import "../styles/components/HomeBanner.css";

function ProductCard({ product, onClose }) {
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
        <img src={product.image} alt={product.name} />
      </div>
      <div className="hotspot-card-info">
        <h3>{product.name}</h3>
        <p className="hotspot-card-price">${product.price.toFixed(2)}</p>
        <p className="hotspot-card-details">{product.details}</p>
      </div>
    </div>
  );
}

function HomeBanner({ data }) {
  const [activeHotspot, setActiveHotspot] = useState(null);
  const bannerRef = useRef(null);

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

  function toggleHotspot(id) {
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

        {data.hotspots.map((hotspot) => (
          <div
            key={hotspot.id}
            className="hotspot-wrap"
            style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
          >
            <button
              type="button"
              className={`hotspot-btn ${activeHotspot === hotspot.id ? "active" : ""}`}
              onClick={() => toggleHotspot(hotspot.id)}
              aria-label={`View ${hotspot.product.name}`}
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>

            {activeHotspot === hotspot.id && (
              <ProductCard
                product={hotspot.product}
                onClose={() => setActiveHotspot(null)}
              />
            )}
          </div>
        ))}

        <div className="banner-video-section">
          <video
            className="banner-video"
            src={data.video.src}
            poster={data.video.poster}
            autoPlay
            muted
            loop
            playsInline
            aria-label={data.video.alt}
          />
          <span className="video-label">Runway</span>
        </div>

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
