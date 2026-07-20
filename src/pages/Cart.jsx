import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    fetch(`${import.meta.env.VITE_API_URL}/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load cart");
        setItems(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [navigate]);

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-8 py-16 text-center text-gray-500">
        Loading cart...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1200px] mx-auto px-8 py-16 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <Link to="/products" className="text-[#1f3864] font-semibold hover:text-[#e8b84b]">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-8">
      <h2 className="text-2xl font-bold text-[#1f3864] mb-8">Your Cart</h2>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-6">Your cart is empty.</p>
          <Link
            to="/products"
            className="inline-block bg-[#1f3864] hover:bg-[#e8b84b] hover:text-[#1f3864] text-white font-semibold px-6 py-3 rounded transition-colors"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-8">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#dddddd] rounded-lg p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-[#1f3864]">{item.product.name}</h3>
                  <p className="text-sm text-gray-500">{item.product.category}</p>
                  <p className="text-[#e8b84b] font-bold mt-1">
                    ${item.product.price.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  <p className="font-semibold text-[#1f3864]">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#dddddd] rounded-lg p-6 max-w-md ml-auto">
            <div className="flex justify-between text-lg font-bold text-[#1f3864] mb-4">
              <span>Total</span>
              <span className="text-[#e8b84b]">${total.toFixed(2)}</span>
            </div>
            <Link
              to="/products"
              className="block text-center bg-[#1f3864] hover:bg-[#e8b84b] hover:text-[#1f3864] text-white font-semibold py-2.5 rounded transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
