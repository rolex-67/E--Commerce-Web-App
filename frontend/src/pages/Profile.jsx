import React, { useEffect } from "react";
import MyOrdersPage from "./MyOrdersPage";
import { clearCart } from "../../redux/slice/cartSlice";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../redux/slice/authSlice";

const Profile = () => {
    // FIX: Map userInfo (from state) to user (local variable)
    const { userInfo: user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        // This checks for the existence of the logged-in user object
        if (!user) {
            navigate("/login");
        }
    }, [user, navigate]);

    const handleLogout = () => {
        dispatch(logout());
        dispatch(clearCart());
        navigate("/login");
    };

    return (
        <div className="min-h-screen flex flex-col ">
            <div className="flex-grow container mx-auto p-4 md:p-6">
                <div className="flex flexcol md:flex-row md:space-x-6 space-y-6 md:space-y-0">
                    {/* Left section */}
                    <div className="w-full md:w-1/3 lg:w-1/4 shadow-md rounded-lg p-6">
                        <h1 className="text-2xl md:text-3xl font-bold mb-4">
                            {/* Display user name safely */}
                            {user?.name}
                        </h1>
                        <p className="text-lg text-gray-600 mb-4">
                            {/* Display user email safely */}
                            {user?.email}
                        </p>
                        <button onClick={handleLogout} className="w-full bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600">
                            Logout
                        </button>
                    </div>
                    {/* Right Section:Orders Table */}
                    <div className="w-full md:w-2/3 lg:2-3/4 ">
                        <MyOrdersPage />
                    </div>
                </div>
            </div>
        </div>
    );  
};

export default Profile;