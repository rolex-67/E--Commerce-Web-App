import React from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { fetchAdminProducts } from '../../redux/slice/adminProductSlice';
import { fetchAllOrders } from '../../redux/slice/adminOrderSlice';

// Helper function for status badge colors (Retained from original context)
const getStatusClasses = (status) => {
    switch (status) {
        case 'Delivered':
            return 'bg-green-100 text-green-700';
        case 'Shipped':
            return 'bg-blue-100 text-blue-700';
        case 'Processing':
            return 'bg-yellow-100 text-yellow-700';
        case 'Cancelled':
            return 'bg-red-100 text-red-700';
        default:
            return 'bg-gray-100 text-gray-700';
    }
};

const AdminHomePage = () => {
    const dispatch = useDispatch();
    // FIX 1: Accessing product list only.
    const {products, loading: productsLoading, error: productsError} = useSelector((state) => state.adminProducts); 
    
    // FIX 2 (CRITICAL): Access orders list AND calculated metrics (totalSales, totalOrders) from adminOrders slice
    const {orders, totalSales, totalOrders, loading: ordersLoading, error: ordersError} = useSelector((state) => state.adminOrders);

    React.useEffect(() => {
        dispatch(fetchAdminProducts());
        dispatch(fetchAllOrders());
    }, [dispatch]);

    // Handle initial loading and errors
    if (productsLoading || ordersLoading) {
        return <div className='text-center py-10'>Loading Admin Data...</div>;
    }
    
    if (productsError) {
        return <p className='text-center py-10 text-red-500'>Error loading products: {productsError}</p>;
    }
    
    if (ordersError) {
        // NOTE: The Redux state returns action.payload for rejection, which is error.response.data (an object).
        // If error.payload is a string, this is okay. If it's an object, it will display [object Object].
        return <p className='text-center py-10 text-red-500'>Error loading orders: {ordersError?.message || JSON.stringify(ordersError)}</p>;
    }
    
    return (
        <div className='max-w-7xl mx-auto p-6'>
            <h1 className='text-3xl font-bold mb-6'>Admin DashBoard</h1>
            
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                {/* REVENUE CARD */}
                <div className='p-4 shadow-md rounded-lg'>
                    <h2 className='text-xl font-semibold'>
                        Revenue
                    </h2>
                    {/* FIX 3 (CRITICAL): Use calculated totalSales from Redux state */}
                    <p className='text-2xl '>Rs {totalSales.toFixed(2)}</p>
                </div>
                
                {/* TOTAL ORDER CARD */}
                <div className='p-4 shadow-md rounded-lg'>
                    <h2 className='text-xl font-semibold'>
                        Total Order
                    </h2>
                    {/* FIX 4: Use calculated totalOrders from Redux state */}
                    <p className='text-2xl '>{totalOrders}</p> 
                    <Link to="/admin/orders" className='text-blue-500 hover:underline'>Manage Orders</Link>
                </div>
                
                {/* TOTAL PRODUCTS CARD */}
                <div className='p-4 shadow-md rounded-lg'>
                    <h2 className='text-xl font-semibold'>
                        Total Products
                    </h2>
                    {/* FIX 5: Use actual length of products array fetched from Redux */}
                    <p className='text-2xl '>{products.length}</p> 
                    <Link to="/admin/products" className='text-blue-500 hover:underline'>Manage Products</Link>
                </div>
            </div>


            <div className='mt-8'> {/* Increased margin */}
                <h2 className='text-2xl font-semibold mb-4'>Recent Orders</h2>
                
                <div className='overflow-x-auto shadow-md sm:rounded-lg'>
                    <table className='min-w-full text-left text-gray-500'> 
                        
                        <thead className='bg-gray-100 text-xs uppercase text-gray-700'>
                            <tr>
                                <th className=' py-3 px-4'>Order ID</th>
                                <th className=' py-3 px-4'>User</th>
                                <th className=' py-3 px-4'>Total Price</th>
                                <th className=' py-3 px-4'>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.length > 0 ? (
                                // FIX 6: Use orders array from Redux state
                                orders.slice(0, 5).map((order) => ( // Show only the 5 most recent orders
                                    <tr key={order._id} className='border-b hover:bg-gray-50 cursor-pointer'>
                                        <td className='p-4 font-medium text-gray-900'>#{order._id}</td>
                                        {/* NOTE: We rely on the backend populating 'user' (user.name) */}
                                        <td className='p-4'>{order.user?.name || 'N/A'}</td> 
                                        <td className='p-4'>Rs {order.totalPrice ? order.totalPrice.toFixed(2) : '0.00'}</td>
                                        <td className='p-4'>
                                            <span className={`py-1 px-3 rounded-full text-xs font-medium ${getStatusClasses(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className='p-4 text-center text-gray-500'>No Recent Orders Found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default AdminHomePage;