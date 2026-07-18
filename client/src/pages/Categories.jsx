import "../styles/pages/Categories.css";

const categories = [
  {
    title: "Women",
    subtitle: "Light, elegant styles for modern wardrobes",
    tag: "New Arrivals",
    image:
      "https://images.unsplash.com/photo-1521335629791-ce4aec67dd84?w=900&q=80",
  },
  {
    title: "Men",
    subtitle: "Tailored essentials and elevated everyday pieces",
    tag: "Best Sellers",
    image:
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=900&q=80",
  },
  {
    title: "Active",
    subtitle: "Performance-ready sets that move with you",
    tag: "Limited Drop",
    image:
      "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=900&q=80",
  },
];

function Categories() {
  return (
    <section className="categories-page">
      <div className="categories-hero">
        <div>
          <small>My Categories</small>
          <h1>Discover curated fashion collections made for you.</h1>
          <p>
            Explore handpicked categories filled with seasonal style, everyday
            staples, and head-turning outfits to elevate your wardrobe.
          </p>
        </div>
        <div className="categories-actions">
          <button type="button" className="categories-action">
            Shop New Arrivals
          </button>
          <button type="button" className="categories-action">
            Browse All Styles
          </button>
        </div>
      </div>

      <div className="category-grid">
        {categories.map((category) => (
          <article
            key={category.title}
            className="category-card"
            style={{ backgroundImage: `url(${category.image})` }}
          >
            <div className="category-card-content">
              <span className="category-tag">{category.tag}</span>
              <h2>{category.title}</h2>
              <p>{category.subtitle}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Categories;
