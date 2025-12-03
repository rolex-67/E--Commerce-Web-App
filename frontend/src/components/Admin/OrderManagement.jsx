import React, { useEffect } from 'react'
import { useState } from 'react'; 
// FIX 1: Import necessary hooks and actions
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchAllOrders, updateOrderStatus, deleteOrder } from '../../../redux/slice/adminOrderSlice'; 
// NOTE: Removed unused 'use' import and commented out mock orders

const OrderManagement = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    // FIX 2: Correctly map user object (aliased from userInfo)
    const { userInfo: user } = useSelector((state) => state.auth); 
    const { orders, loading, error } = useSelector((state) => state.adminOrders);
    
    // FIX 3 (CRITICAL): Initialize local state with Redux orders data
    const [ordersState, setOrdersState] = useState(orders); 

    // Sync local state with Redux state whenever Redux state changes
    useEffect(() => {
        setOrdersState(orders);
    }, [orders]); 

    // Fetch orders and enforce role check on mount
    useEffect(() => {
        if(!user || user.role !== "admin") {
            navigate("/");
            return;
        }
        if(!loading && orders.length === 0) {
            dispatch(fetchAllOrders());
        }
    }, [user, navigate, dispatch, loading, orders.length]);


    const handleStatusChange = (orderId, newStatus) => {
        // Dispatch update action
        dispatch(updateOrderStatus({ orderId, status: newStatus }))
            .unwrap()
            .then(() => {
                // Redux store will automatically update the global state, 
                // which triggers the useEffect setting ordersState.
                console.log(`Order ${orderId} status updated to ${newStatus}`);
            })
            .catch((err) => {
                console.error("Failed to update order status:", err);
                // Handle error notification here if needed
            });
    };

    const handleDeleteOrder = (orderId) => {
        if(window.confirm("Are you sure you want to delete this order?")){
            dispatch(deleteOrder(orderId))
                .catch(err => console.error("Failed to delete order:", err));
        }
    }


    const statusOptions = ["Processing", "Shipped", "Delivered", "Cancelled"];


    return (
        <div className='max-w-7xl mx-auto p-6'>
            <h2 className='text-2xl font-bold mb-6 '>Order Management</h2>
            {loading && <div className='text-center py-4'>Loading orders...</div>}
            {error && <div className='text-center py-4 text-red-500'>Error: {error?.message || JSON.stringify(error)}</div>}
            
            <div className='overflow-x-auto shadow-md sm:rounded-lg'>
                <table className='min-w-full text-left text-gray-500 '>

                    <thead className='bg-gray-100 text-xs uppercase text-gray-700'>
                        <tr>
                            <th className='py-3 px-4'>Order ID</th>
                            <th className='py-3 px-4'>Customer</th>
                            <th className='py-3 px-4'>Total Price</th>
                            <th className='py-3 px-4'>Status</th>
                            <th className='py-3 px-4'>Actions</th>
                        </tr>
                    </thead>
                    
                    <tbody>
                        {/* FIX 4: Use the ordersState (derived from Redux) for mapping */}
                        {ordersState.length > 0 ? (
                            ordersState.map((order) => (
                                <tr key={order._id} className='border-b hover:bg-gray-50 cursor-pointer'> 
                                    <td className='py-4 px-4 font-medium text-gray-900 whitespace-nowrap'>
                                        #{order._id}
                                    </td>
                                    {/* FIX 5: Safely access user name (relying on backend populating 'user') */}
                                    <td className='p-4'>{order.user?.name || 'N/A'}</td> 
                                    <td className='p-4'>${Number(order.totalPrice).toFixed(2)}</td>
                                    <td className='p-4'>
                                        <select
                                            name="status"
                                            id={`status-${order._id}`}
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                            className="border rounded p-1 text-sm bg-white"
                                        >
                                            {statusOptions.map(status => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className='p-4 flex gap-2'>
                                        {/* Mark Delivered button */}
                                        {order.status !== 'Delivered' && (
                                            <button  
                                                onClick={() => handleStatusChange(order._id, "Delivered")} 
                                                className="text-green-600 hover:underline text-sm"
                                            >
                                                Mark Delivered
                                            </button>
                                        )}
                                        {/* Delete button */}
                                        <button 
                                            onClick={() => handleDeleteOrder(order._id)}
                                            className="text-red-600 hover:underline text-sm"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="p-4 text-center text-gray-500">No orders found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default OrderManagement