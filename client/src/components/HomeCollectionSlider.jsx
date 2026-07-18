import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { HOME_SLIDER_THEMES } from "../constants/homeSliderThemes";
import "../styles/components/HomeCollectionSlider.css";
function HomeCollectionSlider({ collection }) {
  const trackRef = useRef(null);
  const theme = HOME_SLIDER_THEMES[collection.key] || HOME_SLIDER_THEMES.menswear;
  const variant = theme.variant;

  function scrollByCard(direction) {
    const track = trackRef.current;
    if (!track) return;

    const card = track.querySelector(".home-slider-card");
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    const amount = card ? card.offsetWidth + gap : track.clientWidth;
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  return (
    <section
      className={`home-slider-section home-slider-${variant}`}
      style={{ background: theme.bg }}
    >
      <div className="home-slider-inner">
        <header className="home-slider-header">
          <div className="home-slider-title">
            <span className="home-slider-eyebrow">{collection.eyebrow}</span>
            <h2>{collection.title}</h2>
          </div>

          <div className="home-slider-controls">
            <Link to={collection.path} className="home-slider-view-all">
              View All
              <ArrowUpRight size={16} />
            </Link>
            <div className="home-slider-nav">
              <button
                type="button"
                className="home-slider-nav-btn"
                onClick={() => scrollByCard(-1)}
                aria-label={`Previous ${collection.title} items`}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="home-slider-nav-btn"
                onClick={() => scrollByCard(1)}
                aria-label={`Next ${collection.title} items`}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </header>

        <div className="home-slider-track-wrap">
          <div className="home-slider-track" ref={trackRef}>
            {collection.items.map((item) => (
              <Link
                key={item.key}
                to={item.path}
                className={`home-slider-card home-slider-card-${theme.cardStyle}`}
              >
                <div className="home-slider-card-image">                  <img src={item.image} alt={item.name} loading="lazy" />
                </div>
                <div className="home-slider-card-body">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <span className="home-slider-card-link">
                    Shop Now
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeCollectionSlider;
