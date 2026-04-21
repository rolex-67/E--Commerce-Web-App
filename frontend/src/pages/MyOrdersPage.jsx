// src/pages/MyOrdersPage.jsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserOrders } from "../../redux/slice/orderSlice.js";




const MyOrdersPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Support either `Orders` or `orders` in the slice (fallbacks)
  const { Orders, orders, loading, error } = useSelector((state) => state.order || {});
  const orderList = Orders || orders || [];

  useEffect(() => {
    dispatch(fetchUserOrders());
  }, [dispatch]);

  const handleRowClick = (orderId) => {
    navigate(`/order/${orderId}`);
  };

  if (loading) {
    return <div className="text-center p-4">Loading orders...</div>;
  }

  if (error) {
    return <div className="text-center p-4 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-bold mb-6">My Orders</h2>
      <div className="relative shadow-md sm:rounded-lg overflow-hidden">
        <table className="min-w-full text-left text-gray-500">
          <thead className="bg-gray-100 text-xs uppercase text-gray-700">
            <tr>
              <th className="py-2 px-4 sm:py-3">Image</th>
              <th className="py-2 px-4 sm:py-3">Order ID</th>
              <th className="py-2 px-4 sm:py-3">Created</th>
              <th className="py-2 px-4 sm:py-3">Shipping Address</th>
              <th className="py-2 px-4 sm:py-3">Items</th>
              <th className="py-2 px-4 sm:py-3">Price</th>
              <th className="py-2 px-4 sm:py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orderList.length > 0 ? (
              orderList.map((order) => {
                // tolerate different field casings
                const created = order.createdAt || order.createdat || order.created || null;
                const createdDate = created ? new Date(created) : null;

                return (
                  <tr
                    key={order._id || order.id}
                    onClick={() => handleRowClick(order._id || order.id)}
                    className="border-b hover:border-gray-50 cursor-pointer"
                  >
                    <td className="py-2 px-2 sm:py-4 sm:px-4">
                      <img
                        src={order.orderItems?.[0]?.image || order.orderItems?.[0]?.product?.image || "https://via.placeholder.com/80"}
                        alt={order.orderItems?.[0]?.name || "Item"}
                        className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-lg"
                      />
                    </td>
                    <td className="py-2 px-2 sm:py-4 font-medium whitespace-nowrap text-gray-900">
                      #{order._id || order.id}
                    </td>
                    <td className="py-2 px-2 sm:py-4 sm:px-4">
                      {createdDate ? createdDate.toLocaleDateString() : "—"}
                      <div>{createdDate ? createdDate.toLocaleTimeString() : ""}</div>
                    </td>
                    <td className="py-2 px-2 sm:py-4 sm:px-4">
                      {order.shippingAddress
                        ? `${order.shippingAddress.city || ""}${order.shippingAddress.city ? ", " : ""}${order.shippingAddress.country || ""}`
                        : "N/A"}
                    </td>
                    <td className="py-2 px-2 sm:py-4 sm:px-4">{order.orderItems?.length ?? 0}</td>
                    <td className="py-2 px-2 sm:py-4 sm:px-4">
                      {typeof order.totalPrice === "number"
                        ? `₹${order.totalPrice.toFixed(2)}`
                        : order.totalPrice ?? "—"}
                    </td>
                    <td className="py-2 px-2 sm:py-4 sm:px-4">
                      <span
                        className={`${
                          order.isPaid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        } py-1 px-2 rounded-full text-xs sm:text-sm font-medium`}
                      >
                        {order.isPaid ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-10 px-4 text-center">
                  <p className="text-gray-500 mb-4">You have no orders yet.</p>
                  <button 
                    onClick={() => navigate('/collection/all')}
                    className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
                  >
                    Start Shopping
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyOrdersPage;
