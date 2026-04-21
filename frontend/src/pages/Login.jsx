import React from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import login from "../assets/login.webp";
import { loginUser } from "../../redux/slice/authSlice";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { mergeCart } from "../../redux/slice/cartSlice";
import { toast } from "sonner";
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  // FIX: Map userInfo (from state) to user (local variable) 
  const { userInfo: user, guestID,loading } = useSelector((state) => state.auth); 
  const { cart } = useSelector((state) => state.cart);

  //Get redirect path from query parameters
  const redirect = new URLSearchParams(location.search).get('redirect') || '/';
  const isCheckoutRedirect = redirect.includes('checkout');

  React.useEffect(() => {
    if (user) {
      // FIX: Use guestID (Capital D) to match the authSlice structure
      if (cart?.products?.length > 0 && guestID) { 
        // FIX: Send the correct parameter structure: { userId: user._id, guestId: guestID }
        dispatch(mergeCart({ userId: user._id, guestId: guestID })).then(() => { 
          navigate(isCheckoutRedirect ? '/checkout' : '/');
        });
      } else {
        navigate(isCheckoutRedirect ? '/checkout' : '/');
      }
    }
  }, [user, navigate, guestID, cart, redirect, isCheckoutRedirect, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }))
      .unwrap()
      .then(() => toast.success("Login successful!"))
      .catch((err) => toast.error(err?.message || "Login failed. Please check your credentials."));
  };

  return (
    <div className="flex ">
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 md:p-1">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white p-8 rounded-lg border shadow-sm"

        >
          <div className="flex justify-center mb-6">
            <h2 className="text-xl font-medium ">Rabbit</h2>
          </div>
          <h1 className="text-2xl font-bold text-center mb-6">Hey There!</h1>
          <p className="text-center mb-6">
            Enter your username and password to login
          </p>
          <div className="mb-4">
            <label htmlFor="" className="block text-sm font-semibold mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="Enter your email address"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="" className="block text-sm font-semibold mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="Enter your Password "
            />
          </div>
          <button
            type="submit"
            className="w-full bg-black text-white p-2 rounded-lg font-semibold hover:bg-gray-800 transition"
          >
            {loading ?"loading..." :"Sign In"}
          </button>
          <p className="mt-6 text-center text-sm">
            Don't have Account? 
            <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className="text-blue-500 ml-1">
              Register
            </Link>
          </p>


        </form>
      </div>
      <div className="hidden md:block w-0.5 bg-gray-800">
        <div className="hfull flex flex-col justify-center items-center  ">
          <img src={login} alt="Login to Account " className="h-[750px] w-full object-cover" />
        </div>
      </div>
    </div>
  );
};

export default Login;