import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowUpRight, ShoppingBag } from "lucide-react";
import { HOME_SLIDER_THEMES } from "../constants/homeSliderThemes";
import "../styles/components/HomeCollectionSlider.css";

const COMPACT_QUERY = "(max-width: 1366px)";

function isCompactScreen() {
  return typeof window !== "undefined" && window.matchMedia(COMPACT_QUERY).matches;
}

function HomeCollectionSlider({ collection }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const theme = HOME_SLIDER_THEMES[collection.key] || HOME_SLIDER_THEMES.menswear;
  const variant = theme.variant;
  const items = collection.items || [];

  const scrollToIndex = useCallback((index) => {
    const track = trackRef.current;
    if (!track) return;

    const next = Math.max(0, Math.min(index, items.length - 1));
    const card = track.querySelectorAll(".home-slider-card")[next];
    if (!card) return;

    const left = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    track.scrollTo({ left, behavior: "smooth" });
    setActiveIndex(next);
  }, [items.length]);

  function scrollByCard(direction) {
    const track = trackRef.current;
    if (!track) return;

    if (isCompactScreen()) {
      scrollToIndex(activeIndex + direction);
      return;
    }

    const card = track.querySelector(".home-slider-card");
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    const amount = card ? card.offsetWidth + gap : track.clientWidth;
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    let frame = 0;

    function updateActive() {
      if (!isCompactScreen()) return;
      const cards = [...track.querySelectorAll(".home-slider-card")];
      if (!cards.length) return;

      const center = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;

      cards.forEach((card, index) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - center);
        if (dist < minDist) {
          minDist = dist;
          closest = index;
        }
      });

      setActiveIndex(closest);
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActive);
    }

    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateActive();

    if (isCompactScreen()) {
      scrollToIndex(0);
    }

    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items.length, scrollToIndex]);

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
            <div className="home-slider-explore">
              <Link to={collection.path} className="home-slider-explore-link">
                Explore All
              </Link>
              <Link
                to={collection.path}
                className="home-slider-explore-bag"
                aria-label={`Shop ${collection.title}`}
              >
                <ShoppingBag size={18} />
              </Link>
            </div>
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
          <button
            type="button"
            className="home-slider-nav-btn home-slider-side-nav home-slider-side-nav-prev"
            onClick={() => scrollByCard(-1)}
            aria-label={`Previous ${collection.title} items`}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="home-slider-nav-btn home-slider-side-nav home-slider-side-nav-next"
            onClick={() => scrollByCard(1)}
            aria-label={`Next ${collection.title} items`}
          >
            <ChevronRight size={22} />
          </button>

          <div className="home-slider-track" ref={trackRef}>
            {items.map((item, index) => (
              <Link
                key={item.key}
                to={item.path}
                className={`home-slider-card home-slider-card-${theme.cardStyle}${
                  index === activeIndex ? " is-active" : ""
                }`}
              >
                <div className="home-slider-card-image">
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <h3 className="home-slider-card-overlay-title">{item.name}</h3>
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
