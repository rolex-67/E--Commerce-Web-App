import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PayPalButton from './PayPalButton'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux';
import { createCheckout } from '../../../redux/slice/checkoutSlice';
import { fetchCart, clearCart } from '../../../redux/slice/cartSlice';

const Checkkoout = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { cart, loading, error } = useSelector((state) => state.cart);
    const { userInfo: user, guestID } = useSelector((state) => state.auth);
    const checkoutSession = useSelector((state) => state.checkout.checkoutSession);

    const [shippingAdress, setshippingAdress] = useState({
        firstname: "",
        lastname: "",
        address: "",
        city: "",
        postalcode: "",
        country: "",
        phone: "",
    });

    const [checkoutId, setCheckoutId] = useState(null);
    const [isCreatingCheckout, setIsCreatingCheckout] = useState(false);

    // FETCH CART ON MOUNT & AUTH CHECK 
    useEffect(() => {
        if (!user && !guestID) {
            navigate("/login?redirect=checkout");
            return;
        }
        dispatch(fetchCart({ userId: user?._id, guestId: guestID }));
    }, [user, guestID, dispatch, navigate]);

    // Update local checkoutId state when Redux session is created
    useEffect(() => {
        if (checkoutSession && checkoutSession._id) {
            setCheckoutId(checkoutSession._id);
        }
    }, [checkoutSession]);

    // FIX: Enhanced product ID extraction
    const getProductId = (product) => {
        return product.productId ||
            product.productID ||
            product._id ||
            product.id ||
            (product.product && (product.product._id || product.product.id));
    };

    const handleCreateCheckout = async (e) => {
        e.preventDefault();
        console.log("Creating checkout, raw cart:", cart);

        if (!cart || !cart.products || cart.products.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        if (!shippingAdress.firstname || !shippingAdress.lastname || !shippingAdress.address || !shippingAdress.city || !shippingAdress.postalcode || !shippingAdress.country || !shippingAdress.phone) {
            alert("Please fill in all delivery details before continuing.");
            return;
        }

        setIsCreatingCheckout(true);

        // FIX: Better product mapping with validation
        const checkoutItems = cart.products.map((p) => {
            const productId = getProductId(p);

            if (!productId) {
                console.error("Missing productId for item:", p);
            }

            return {
                productId,
                quantity: Number(p.quantity) || 1,
                price: Number(p.price) || 0,
                name: p.name || "Unknown Product",
                size: p.size,
                color: p.color,
                image: p.image,
            };
        });

        // Validate that every item has a productId
        const invalidItems = checkoutItems.filter(item => !item.productId);
        if (invalidItems.length > 0) {
            console.error("Items missing productId:", invalidItems);
            alert("Some items in your cart are invalid. Please refresh and try again.");
            setIsCreatingCheckout(false);
            return;
        }

        // FIX: Calculate total price correctly
        const calculatedTotal = checkoutItems.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);

        const payload = {
            checkoutItems,
            shipping: {
                address: shippingAdress.address,
                city: shippingAdress.city,
                postalCode: shippingAdress.postalcode,
                country: shippingAdress.country,
                firstName: shippingAdress.firstname,
                lastName: shippingAdress.lastname,
                phone: shippingAdress.phone,
            },
            paymentMethod: "PayPal",
            totalPrice: calculatedTotal,
        };

        console.log("Dispatching createCheckout with payload:", payload);

        try {
            const result = await dispatch(createCheckout(payload)).unwrap();
            console.log("createCheckout result:", result);

            const id = result?._id || result?.id || result?.checkout?._id || result?.checkoutId || result?.data?._id;
            if (id) {
                setCheckoutId(id);
                console.log("CheckoutId set:", id);
            } else {
                console.warn("createCheckout returned no id, using fallback");
                if (checkoutSession?._id) {
                    setCheckoutId(checkoutSession._id);
                }
            }
        } catch (err) {
            console.error("Error creating checkout session:", err);
            alert("Failed to create checkout session. Please try again.");
        } finally {
            setIsCreatingCheckout(false);
        }
    };

    const handlePaymentSuccess = async (Details) => {
        try {
            const paymentResponse = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/pay`,
                {
                    paymentStatus: "paid",
                    paymentDetails: Details,
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );


            await handleFinalizeCheckout(checkoutId);
        } catch (error) {
            console.error("Payment processing failed:", error);
            alert("Payment processing failed. Please contact support.");
        }
    };

    const handleFinalizeCheckout = async (currentCheckoutId) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${currentCheckoutId}/finalize`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );
            
            // Clear cart from Redux and optionally backend if backend doesn't handle it
            dispatch(clearCart());
            
            navigate("/order-confirmation");
        } catch (error) {
            console.error("Finalizing checkout failed:", error);
            alert("Failed to finalize order. Please contact support.");
        }
    };

    // LOADING STATE CHECKS
    if (loading) {
        return <div className='text-center py-10 text-xl'>Loading checkout...</div>;
    }

    if (error) {
        return <div className='text-center py-10 text-red-500'>Error: {error}</div>;
    }

    // FINAL EMPTY CART CHECK
    if (!cart || !cart.products || cart.products.length === 0) {
        return (
            <div className='text-center py-10'>
                <p className='text-xl mb-4'>Your cart is empty.</p>
                <button
                    onClick={() => navigate('/products')}
                    className='bg-black text-white px-6 py-2 rounded'
                >
                    Continue Shopping
                </button>
            </div>
        );
    }

    // FIX: Calculate display total
    const displayTotal = cart.totalPrice || cart.products.reduce((sum, p) => {
        return sum + (Number(p.price) * Number(p.quantity));
    }, 0);

    return (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-10 px-6 tracking-tighter'>
            {/* LEFT SECTION */}
            <div className="bg-white rounded-lg p-6">
                <h2 className="text-2xl uppercase mb-6">Checkout</h2>
                <form onSubmit={handleCreateCheckout} noValidate>
                    <h3 className='text-lg mb-4'>Contact Details</h3>
                    <div className="mb-4">
                        <label className='block text-gray-700'>Email</label>
                        <input
                            type="email"
                            value={user?.email || "Guest"}
                            className='w-full p-2 border rounded'
                            disabled
                        />
                    </div>

                    <h3 className='text-lg mb-4'>Delivery</h3>
                    <div className="mb-4 grid grid-cols-2 gap-4">
                        <div>
                            <label className='block text-gray-700'>First Name</label>
                            <input
                                type="text"
                                value={shippingAdress.firstname}
                                onChange={(e) => setshippingAdress({
                                    ...shippingAdress,
                                    firstname: e.target.value
                                })}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                        <div>
                            <label className='block text-gray-700'>Last Name</label>
                            <input
                                type="text"
                                value={shippingAdress.lastname}
                                onChange={(e) => setshippingAdress({
                                    ...shippingAdress,
                                    lastname: e.target.value
                                })}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className='block text-gray-700'>Address</label>
                        <input
                            type="text"
                            value={shippingAdress.address}
                            onChange={(e) => setshippingAdress({
                                ...shippingAdress,
                                address: e.target.value
                            })}
                            className='w-full p-2 border rounded'
                            required
                        />
                    </div>

                    <div className="mb-4 grid grid-cols-2 gap-4">
                        <div>
                            <label className='block text-gray-700'>City</label>
                            <input
                                type="text"
                                value={shippingAdress.city}
                                onChange={(e) => setshippingAdress({
                                    ...shippingAdress,
                                    city: e.target.value
                                })}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                        <div>
                            <label className='block text-gray-700'>Postal Code</label>
                            <input
                                type="text"
                                value={shippingAdress.postalcode}
                                onChange={(e) => setshippingAdress({
                                    ...shippingAdress,
                                    postalcode: e.target.value
                                })}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className='block text-gray-700'>Country</label>
                        <input
                            type="text"
                            value={shippingAdress.country}
                            onChange={(e) => setshippingAdress({
                                ...shippingAdress,
                                country: e.target.value
                            })}
                            className='w-full p-2 border rounded'
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className='block text-gray-700'>Phone</label>
                        <input
                            type="tel"
                            value={shippingAdress.phone}
                            onChange={(e) => setshippingAdress({
                                ...shippingAdress,
                                phone: e.target.value
                            })}
                            className='w-full p-2 border rounded'
                            required
                        />
                    </div>

                    <div className="mt-6">
                        {!checkoutId ? (
                            <button
                                type='submit'
                                disabled={isCreatingCheckout}
                                className='w-full bg-black text-white py-3 rounded hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed'
                            >
                                {isCreatingCheckout ? 'Processing...' : 'Continue to Payment'}
                            </button>
                        ) : (
                            <div>
                                <h3 className='text-lg mb-4'>Payment Method</h3>
                                <PayPalButton
                                    amount={displayTotal}
                                    onSuccess={handlePaymentSuccess}
                                    onError={(err) => {
                                        console.error("Payment Failed:", err);
                                        alert("Payment failed. Please try again.");
                                    }}
                                    currency="USD"
                                    clientId={import.meta.env.VITE_PAYPAL_CLIENT_ID}
                                />
                            </div>
                        )}
                    </div>
                </form>
            </div>

            {/* RIGHT SECTION - Order Summary */}
            <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className='text-lg mb-4'>Order Summary</h3>
                <div className="border-t py-4 mb-4">
                    {cart.products.map((product, index) => {
                        const productId = getProductId(product);
                        const uniqueKey = `${productId || index}-${product.size}-${product.color}-${index}`;
                        const itemTotal = Number(product.price) * Number(product.quantity);

                        return (
                            <div key={uniqueKey} className="flex items-start justify-between py-2 border-b">
                                <div className="flex items-start">
                                    <img
                                        src={product.image || "https://via.placeholder.com/150"}
                                        alt={product.name || "Product"}
                                        className='w-20 h-24 object-cover mr-4 rounded-md'
                                    />
                                    <div>
                                        <h3 className='text-lg'>
                                            {product.name || "Unknown Product"}
                                        </h3>
                                        <p className='text-gray-500'>Size: {product.size}</p>
                                        <p className='text-gray-500'>Color: {product.color}</p>
                                        <p className='text-gray-500'>Qty: {product.quantity}</p>
                                    </div>
                                </div>
                                <p className='text-xl'>
                                    ₹{itemTotal.toFixed(2)}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <div className="flex justify-between items-center text-lg mb-4">
                    <p>SubTotal</p>
                    <p>₹{displayTotal.toFixed(2)}</p>
                </div>

                <div className="flex justify-between items-center text-lg">
                    <p>Shipping</p>
                    <p>Free</p>
                </div>

                <div className="flex justify-between items-center text-lg mt-4 border-t pt-4 font-semibold">
                    <p>Total</p>
                    <p>₹{displayTotal.toFixed(2)}</p>
                </div>
            </div>
        </div>
    );
}

export default Checkkoout;