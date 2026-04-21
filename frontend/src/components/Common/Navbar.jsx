import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineShoppingBag, HiOutlineUser } from "react-icons/hi";
import { HiOutlineBars3, HiBars3BottomRight } from "react-icons/hi2";
import { IoMdClose } from "react-icons/io";
import { useSelector, useDispatch } from "react-redux"; 
import { fetchCart } from "../../../redux/slice/cartSlice"; 

import Searchbar from "./Searchbar";
import CartDrwaer from "../Layout/CartDrwaer";

const Navbar = () => {
  const [draweropen, setDraweropen] = useState(false);
  const [navDraweropen, setNavDraweropen] = useState(false);
  const dispatch = useDispatch(); 
  const { cart } = useSelector((state) => state.cart);
  const { userInfo: user, guestID } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user || guestID) {
        dispatch(fetchCart({ userId: user?._id, guestId: guestID }));
    }
  }, [dispatch, user, guestID]);

  const cartItemCount = cart?.products?.reduce(
    (total, product) => total + product.quantity,
    0
  ) || 0;

  const togglecartdrawer = () => {
    setDraweropen(!draweropen);
  };

  const tooglenavdrawer = () => {
    setNavDraweropen(!navDraweropen);
  };

  return (
    <>
      <nav className="container mx-auto flex items-center justify-between py-4 px-6">
        <div>
          <Link to="/" className="text-2xl font-medium">
            E-Shop
          </Link>
        </div>
        <div className="hidden md:flex space-x-6">
          <Link
            to="/collection/all?gender=Men"
            className="text-gray-700 hover:text-black text-sm  font-medium uppercase"
          >
            Men
          </Link>
          <Link
            to="/collection/all?gender=Women"
            className="text-gray-700 hover:text-black text-sm  font-medium uppercase"
          >
            Women
          </Link>
          <Link
            to="/collection/all?category=Top Wear"
            className="text-gray-700 hover:text-black text-sm  font-medium uppercase"
          >
            Top Wear
          </Link>
          <Link
            to="/collection/all?category=Bottom Wear"
            className="text-gray-700 hover:text-black text-sm  font-medium uppercase"
          >
            Bottom Wear
          </Link>
        </div>

        {/* Right icons */}
        <div className="flex items-center space-x-4 ">
          {/* DESKTOP/HEADER ADMIN BUTTON */}
          {user?.role === 'admin' && (
            <Link 
              to="/admin" 
              className="block bg-black px-2 py-1 rounded text-sm text-white hover:bg-gray-700 transition"
            >
              Admin
            </Link>
          )}

          <Link to="/profile" className="hover:text-black flex items-center gap-2">
            <HiOutlineUser className="h-6 w-6 text-gray-700" />
            {user && (
              <div className="hidden md:flex flex-col text-xs leading-tight">
                <span className="font-semibold">{user.name}</span>
                <span className="text-gray-500 capitalize">{user.role}</span>
              </div>
            )}
          </Link>
          <button
            onClick={togglecartdrawer}
            className=" relative hover:text-black"
          >
            <HiOutlineShoppingBag className="h-6 w-6 text-gray-700" />
            {cartItemCount > 0 && ( 
            <span className="absolute bg-red-500 text-white text-xs rounded-full px-1 py-0.5 ">{cartItemCount}
            </span>
            )}
          </button>

          {/* search */}
          <div className="overflow-hidden">
            <Searchbar />
          </div>

          <button onClick={tooglenavdrawer} className=" md:hidden">
            <HiBars3BottomRight className="h-6 w-6  text-gray-700 " />
          </button>
        </div>
      </nav>
      <CartDrwaer draweropen={draweropen} togglecartdrawer={togglecartdrawer} />

      {/* Mobile NAVIGATION Drawer */}
      <div
        // FIX 1: Added 'md:hidden' to ensure this drawer never appears on desktop screens
        // FIX 2: Corrected 'sm:1/2' to 'sm:w-1/2'
        className={`fixed top-0 left-0 w-3/4 sm:w-1/2 h-full bg-white shadow-lg transform transition-transform duration-300 z-50 md:hidden ${
          navDraweropen ? "translate-x-0" : "-translate-x-full"
        } `}
      >
        <div className="flex justify-end p-4 ">
          <button onClick={tooglenavdrawer}>
            <IoMdClose className="h-6 w-6   text-gray-600" />
          </button>
        </div>
        <div className="p-4">
          <h2 className="txt-xl font-semibold mb-4">Menu</h2>
          <nav className="space-y-4">
            <Link
              to="/collection/all?gender=Men"
              onClick={tooglenavdrawer}
              className="block text-gray-700 hover:text-black"
            >
              Men
            </Link>
            <Link
              to="/collection/all?gender=Women"
              onClick={tooglenavdrawer}
              className="block text-gray-700 hover:text-black"
            >
              Women
            </Link>
            <Link
              to="/collection/all?category=Top Wear"
              onClick={tooglenavdrawer}
              className="block text-gray-700 hover:text-black"
            >
              Top Wear
            </Link>
            <Link
              to="/collection/all?category=Bottom Wear"
              onClick={tooglenavdrawer}
              className="block text-gray-700 hover:text-black"
            >
              Bottom Wear
            </Link>
          </nav>
        </div>
        
        {/* MOBILE ADMIN BUTTON */}
        {user?.role === 'admin' && (
            <div className="p-4 border-t mt-auto">
                <Link 
                    to="/admin" 
                    onClick={tooglenavdrawer}
                    className="w-full block text-center bg-black text-white p-2 rounded hover:bg-gray-700 transition"
                >
                    Admin Dashboard
                </Link>
            </div>
        )}
      </div>
    </>
  );
};

export default Navbar;