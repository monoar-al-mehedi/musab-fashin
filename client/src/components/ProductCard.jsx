import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import "../styles/components/ProductCard.css";

function ProductCard({ product }) {
  const navigate = useNavigate();

  return (
    <article className="product-card">
      <div className="product-card-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {!product.inStock && (
          <span className="out-of-stock-badge">Out of stock</span>
        )}
      </div>
      <div className="product-card-body">
        <h3>{product.name}</h3>
        <p className="product-card-price">${product.price.toFixed(2)}</p>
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
