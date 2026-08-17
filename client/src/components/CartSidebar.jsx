import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, ShoppingBag, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/formatPrice";
import "../styles/components/CartSidebar.css";

function CartSidebar() {
  const {
    items,
    isOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalPrice,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  function handleContinueShopping() {
    closeCart();
    navigate("/shop");
  }

  function handleCheckout() {
    closeCart();
    if (!user) {
      navigate("/register", {
        state: { from: "/checkout", checkout: true },
      });
      return;
    }
    navigate("/checkout");
  }
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      <div
        className={`cart-overlay ${isOpen ? "open" : ""}`}
        onClick={closeCart}
        aria-hidden="true"
      />

      <aside
        className={`cart-sidebar ${isOpen ? "open" : ""}`}
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
      >
        <div className="cart-header">
          <h2>
            Shopping Cart
            {totalItems > 0 && (
              <span className="cart-count">({totalItems})</span>
            )}
          </h2>
          <button
            type="button"
            className="cart-close-btn"
            onClick={closeCart}
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        <div className="cart-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">
                <ShoppingBag size={48} strokeWidth={1.25} />
              </div>
              <h3>Your Cart is empty</h3>
              <p>Go find your favorite products and add to the cart.</p>
              <button
                type="button"
                className="continue-shopping-btn"
                onClick={handleContinueShopping}
              >
                Continue Shopping
              </button>            </div>
          ) : (
            <>
              <ul className="cart-items">
                {items.map((item) => (
                  <li key={item.lineId || item.id} className="cart-item">
                    <div className="cart-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <div className="cart-item-placeholder">
                          {item.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="cart-item-details">
                      <h4>{item.name}</h4>
                      {(item.selectedSize || item.selectedColor) && (
                        <p className="cart-item-meta">
                          {[item.selectedColor, item.selectedSize].filter(Boolean).join(" / ")}
                        </p>
                      )}
                      <p className="cart-item-price">
                        {formatPrice(item.price)}
                      </p>
                      <div className="cart-item-actions">
                        <div className="quantity-control">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.lineId || item.id, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            disabled={item.quantity <= 1}
                          >
                            <Minus size={14} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.lineId || item.id, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => removeFromCart(item.lineId || item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Total</span>
                  <span className="cart-total-price">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
                <button type="button" className="checkout-btn" onClick={handleCheckout}>
                  Checkout
                </button>
                <button
                  type="button"
                  className="continue-shopping-link"
                  onClick={handleContinueShopping}
                >
                  Continue Shopping
                </button>              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}

export default CartSidebar;
