import { useState, useEffect } from "react";
import HomeBanner from "../components/HomeBanner";
import HomeSliders from "../components/HomeSliders";
import "../styles/pages/Home.css";

const fallbackData = {
  bannerImage:
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=80",
  bannerAlt: "Musab Fashion collection",
  video: {
    src: "https://videos.pexels.com/video-files/4824131/4824131-uhd_2560_1440_25fps.mp4",
    poster:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
    alt: "Model ramp walk",
  },
  hotspots: [],
};

function Home() {
  const [bannerData, setBannerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/home/banner").then((res) => res.json()),
      fetch("/api/banners/home").then((res) => (res.ok ? res.json() : null)),
    ])
      .then(([homeData, adminBanner]) => {
        setBannerData({
          ...homeData,
          bannerImage: adminBanner?.image || homeData.bannerImage,
          bannerAlt: adminBanner?.alt || homeData.bannerAlt,
        });
      })
      .catch(() => setBannerData(fallbackData))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="home-page">
        <div className="home-loading">Loading...</div>
      </section>
    );
  }

  return (
    <section className="home-page">
      <HomeBanner data={bannerData} />
      <HomeSliders />
    </section>
  );
}

export default Home;
