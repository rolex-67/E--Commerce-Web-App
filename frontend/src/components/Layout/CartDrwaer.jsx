import React from "react";
import { IoMdClose } from "react-icons/io";
import CartContent from "../Cart/CartContent";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const CartDrwaer = ({ draweropen, togglecartdrawer }) => {
    const navigate = useNavigate();
    const { userInfo, guestID } = useSelector((state) => state.auth);
    const { cart } = useSelector((state) => state.cart);
    const userId = userInfo?._id || null;
    const guestId = guestID;

    // FIX: Robust check to see if there are products to render
    // We check if cart exists, if products array exists, and if it has length > 0
    const hasItems = cart && Array.isArray(cart.products) && cart.products.length > 0;

    const handlecheckout = () => {
        togglecartdrawer();
        if (!userInfo) {
            navigate("/login?redirect=checkout");
        } else {
            navigate("/checkout");
        }
    };

    return (
        <div
            className={`fixed top-0 right-0 w-3/4 sm:w-1/2 md:w-[30rem] h-full bg-white shadow-lg transform transition-transform duration-300 flex flex-col z-50 ${draweropen ? "translate-x-0" : "translate-x-full"
                }`}
        >
            {/* Close Button */}
            <div className="flex justify-end p-4">
                <button onClick={togglecartdrawer}>
                    <IoMdClose className="h-6 w-6 text-gray-600" />
                </button>
            </div>

            {/* Cart Content */}
            <div className="flex-grow p-4 overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4">Your Cart</h2>

                {/* FIX: Render CartContent if items exist, otherwise show empty message */}
                {hasItems ? (
                    <CartContent cart={cart} userId={userId} guestId={guestId} />
                ) : (
                    <p className="text-gray-500 text-center mt-10">Your cart is empty.</p>
                )}
            </div>

            {/* Checkout Button (Only show if items exist) */}
            <div className="p-4 bg-white sticky bottom-0 border-t">
                {hasItems && (
                    <>
                        <button
                            onClick={handlecheckout}
                            className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
                        >
                            Checkout
                        </button>
                        <p className="text-sm tracking-tighter text-gray-500 mt-2 text-center">
                            Shipping taxes and discount codes calculated at checkout
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};

export default CartDrwaer;