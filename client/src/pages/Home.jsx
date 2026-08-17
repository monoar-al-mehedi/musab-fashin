import { useState, useEffect } from "react";
import HomeBanner from "../components/HomeBanner";
import HomeSliders from "../components/HomeSliders";
import "../styles/pages/Home.css";

const fallbackData = {
  bannerImage:
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=80",
  bannerAlt: "Musab Fashion collection",
  video: {
    src: "/videos/runway.mp4",
    poster: "/videos/runway-poster.jpg",
    alt: "Runway fashion walk",
  },
  hotspots: [],
};

function mergeHotspotProducts(hotspots, products) {
  const byId = new Map(
    (Array.isArray(products) ? products : []).map((product) => [
      String(product.id || product._id),
      product,
    ]),
  );

  return (Array.isArray(hotspots) ? hotspots : [])
    .map((hotspot) => {
      const live = byId.get(String(hotspot.productId || hotspot.product?.id));
      const product = live
        ? {
            ...hotspot.product,
            ...live,
            id: live.id || live._id,
            details: live.details || hotspot.product?.details || "",
          }
        : hotspot.product;

      if (!product?.name) return null;
      return { ...hotspot, product };
    })
    .filter(Boolean);
}

function Home() {
  const [bannerData, setBannerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/home/banner").then((res) => res.json()),
      fetch("/api/banners/home").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/products").then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([homeData, adminBanner, products]) => {
        setBannerData({
          ...fallbackData,
          ...homeData,
          bannerImage: adminBanner?.image || homeData.bannerImage || fallbackData.bannerImage,
          bannerAlt: adminBanner?.alt || homeData.bannerAlt || fallbackData.bannerAlt,
          video: homeData.video ?? fallbackData.video,
          hotspots: mergeHotspotProducts(homeData.hotspots, products),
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
