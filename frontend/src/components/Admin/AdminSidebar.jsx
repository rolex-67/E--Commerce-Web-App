import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FaBoxOpen, FaClipboardList, FaSignOutAlt, FaStore, FaUser } from "react-icons/fa";
import { useDispatch, useSelector } from 'react-redux'; // FIX 1: Added useSelector
import { clearCart } from '../../../redux/slice/cartSlice';
import { logout } from '../../../redux/slice/authSlice'; // FIX 2: Imported logout action

const AdminSidebar = () => {
    // FIX 3: Added useSelector to access user info (optional, but good practice if needed later)
    const { userInfo: user } = useSelector((state) => state.auth); 
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const handlelogout = () => {
        // FIX 4 (CRITICAL): Dispatch the actual logout action
        dispatch(logout()) 
        dispatch(clearCart())
        navigate("/")
    }

    return (
        // FIX: The width (w-64) and full height (min-h-screen) are necessary 
        // to define its desktop presence and ensure the dark background.
        <div className='w-64 bg-gray-900 min-h-screen p-6 text-gray-100'> 
            <div className='mb-6'>
                <Link to="/admin" className="text-2xl font-medium text-white">Rabbit</Link> 
            </div>

            <h2 className='text-xl font-medium mb-6 text-center text-gray-200'>Admin Dashboard</h2>

            <nav className='flex flex-col space-y-2'>
                <NavLink 
                    to="/admin/users" 
                    className={({ isActive }) => isActive 
                        ? "bg-gray-700 text-white py-3 px-4 rounded flex items-center space-x-2" 
                        : "text-gray-300 hover:bg-gray-700 hover:text-white py-3 px-4 rounded flex items-center space-x-2"
                    }
                >
                    <FaUser />
                    <span>Users</span>
                </NavLink>

                <NavLink 
                    to="/admin/products" 
                    className={({ isActive }) => isActive 
                        ? "bg-gray-700 text-white py-3 px-4 rounded flex items-center space-x-2" 
                        : "text-gray-300 hover:bg-gray-700 hover:text-white py-3 px-4 rounded flex items-center space-x-2"
                    }
                >
                    <FaBoxOpen />
                    <span>Products</span>
                </NavLink>

                <NavLink 
                    to="/admin/orders" 
                    className={({ isActive }) => isActive 
                        ? "bg-gray-700 text-white py-3 px-4 rounded flex items-center space-x-2" 
                        : "text-gray-300 hover:bg-gray-700 hover:text-white py-3 px-4 rounded flex items-center space-x-2"
                    }
                >
                    <FaClipboardList />
                    <span>Orders</span>
                </NavLink>

                <NavLink 
                    to="/" 
                    className={({ isActive }) => isActive 
                        ? "bg-gray-700 text-white py-3 px-4 rounded flex items-center space-x-2" 
                        : "text-gray-300 hover:bg-gray-700 hover:text-white py-3 px-4 rounded flex items-center space-x-2"
                    }
                >
                    <FaStore />
                    <span>Shop</span>
                </NavLink>

                <div className='mt-6 pt-4'> 
                    <button 
                        onClick={handlelogout} 
                        className='w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded flex items-center justify-center space-x-2'
                    >
                        <FaSignOutAlt />
                        <span>Logout</span>
                    </button>
                </div>
            </nav>
        </div>
    )
}

export default AdminSidebar