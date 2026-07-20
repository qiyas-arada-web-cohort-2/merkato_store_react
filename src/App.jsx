import { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState(null);

  const loadCart = useCallback(async () => {
    const currentToken = localStorage.getItem("token");
    if (!currentToken) {
      setCartCount(0);
      return;
    }

    const res = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
      headers: { Authorization: `Bearer ${currentToken}` },
    });

    if (res.ok) {
      const items = await res.json();
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));
    } else if (res.status === 401) {
      localStorage.removeItem("token");
      setToken(null);
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [token, loadCart]);

  function handleAuthSuccess(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setCartCount(0);
  }

  async function addToCart(productId, productName) {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      window.location.href = "/login";
      return;
    }

    const res = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${currentToken}`,
      },
      body: JSON.stringify({ productId }),
    });

    if (res.ok) {
      await loadCart();
      setToast({ message: `${productName} added to cart!` });
      setTimeout(() => setToast(null), 3000);
    } else if (res.status === 401) {
      localStorage.removeItem("token");
      setToken(null);
      window.location.href = "/login";
    }
  }

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <Header
          cartCount={cartCount}
          token={token}
          onLogout={handleLogout}
        />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home addToCart={addToCart} />} />
            <Route
              path="/products"
              element={<Products addToCart={addToCart} />}
            />
            <Route path="/cart" element={<Cart />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="/login"
              element={<Login onAuthSuccess={handleAuthSuccess} />}
            />
            <Route
              path="/register"
              element={<Register onAuthSuccess={handleAuthSuccess} />}
            />
          </Routes>
        </main>
        <Footer />
        {toast && <Toast message={toast.message} />}
      </div>
    </BrowserRouter>
  );
}
