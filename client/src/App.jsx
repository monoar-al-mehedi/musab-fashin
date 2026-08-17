import { Routes, Route, useLocation } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import CartSidebar from "./components/CartSidebar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import CollectionPage from "./pages/CollectionPage";
import Blog from "./pages/Categories";
import Contact from "./pages/Contact";
import CustomerProfile from "./pages/CustomerProfile";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Registration from "./pages/Registration";
import ForgotPassword from "./pages/ForgotPassword";
import ForgotUsername from "./pages/ForgotUsername";
import ProductDetailPage from "./pages/ProductDetailPage";
import { COLLECTIONS } from "./constants/collections";
import "./App.css";

function App() {
  const { pathname } = useLocation();
  const isAuthPage = ["/login", "/register", "/forgot-password"].includes(pathname);

  return (
    <AuthProvider>
    <CartProvider>
      <div className={isAuthPage ? "app app--login" : "app"}>
        {!isAuthPage && <Navbar />}
        {!isAuthPage && <CartSidebar />}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/men" element={<CollectionPage collection={COLLECTIONS.men} />} />
            <Route path="/women" element={<CollectionPage collection={COLLECTIONS.women} />} />
            <Route path="/kids" element={<CollectionPage collection={COLLECTIONS.kids} />} />
            <Route path="/footwear" element={<CollectionPage collection={COLLECTIONS.footwear} />} />
            <Route
              path="/accessories"
              element={<CollectionPage collection={COLLECTIONS.accessories} />}
            />
            <Route path="/blog" element={<Blog />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/profile" element={<CustomerProfile />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Registration />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/forgot-username" element={<ForgotUsername />} />
          </Routes>
        </main>
        {!isAuthPage && <Footer />}
        {!isAuthPage && <WhatsAppButton />}
      </div>
    </CartProvider>
    </AuthProvider>
  );
}

export default App;
