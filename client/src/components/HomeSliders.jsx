import { useEffect, useState } from "react";
import HomeCollectionSlider from "./HomeCollectionSlider";
import { FALLBACK_HOME_SLIDERS } from "../constants/homeSliderThemes";

function HomeSliders() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/home-sliders")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCollections(data);
        } else {
          setCollections(FALLBACK_HOME_SLIDERS);
        }
      })
      .catch(() => setCollections(FALLBACK_HOME_SLIDERS))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="home-sliders-loading">Loading collections...</p>;
  }

  return (
    <div className="home-sliders">
      {collections.map((collection) => (
        <HomeCollectionSlider key={collection.key} collection={collection} />
      ))}
    </div>
  );
}

export default HomeSliders;
