import { Routes, Route } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import CartSidebar from "./components/CartSidebar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import CollectionPage from "./pages/CollectionPage";
import Blog from "./pages/Categories";
import Contact from "./pages/Contact";
import CustomerProfile from "./pages/CustomerProfile";
import Login from "./pages/Login";
import Registration from "./pages/Registration";
import ForgotPassword from "./pages/ForgotPassword";
import ForgotUsername from "./pages/ForgotUsername";
import ProductDetailPage from "./pages/ProductDetailPage";
import { COLLECTIONS } from "./constants/collections";
import "./App.css";

function App() {
  return (
    <CartProvider>
      <div className="app">
        <Navbar />
        <CartSidebar />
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
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Registration />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/forgot-username" element={<ForgotUsername />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </CartProvider>
  );
}

export default App;
