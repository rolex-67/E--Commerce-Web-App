import React from "react";
import { RiDeleteBin2Fill } from "react-icons/ri";
import { useDispatch } from "react-redux";
// FIX: Corrected path to go up 3 levels (../../..) to reach the 'frontend' root where 'redux' lives
import { removeFromCart, updateCartItemQuantity } from "../../../redux/slice/cartSlice"; 

const CartContent = ({ cart, userId, guestId }) => {
    const dispatch = useDispatch();
    
    const products = cart?.products || [];

    const handleUpdateQuantity = (productItem, action) => {
        // Handle both casing possibilities for the ID coming from backend/mongo
        const id = productItem.productID || productItem.productId;
        
        const newQuantity = action === 'plus' ? productItem.quantity + 1 : productItem.quantity - 1;
        
        if (newQuantity <= 0) {
            handleRemoveItem(productItem);
            return;
        }

        dispatch(updateCartItemQuantity({
            productId: id, 
            quantity: newQuantity,
            size: productItem.size,
            color: productItem.color,
            guestId: guestId, 
            userId: userId,
        }));
    };

    const handleRemoveItem = (productItem) => {
        const id = productItem.productID || productItem.productId;
        dispatch(removeFromCart({
            productId: id,
            size: productItem.size,
            color: productItem.color,
            guestId: guestId,
            userId: userId,
        }));
    };

    return (
        <div className="space-y-4">
            {products.map((product, index) => {
                const id = product.productID || product.productId || index;
                // Robust Key Generation: Ensure unique key
                const uniqueKey = `${id}-${product.size}-${product.color}-${index}`;

                return ( 
                    <div
                        key={uniqueKey} 
                        className="flex items-center justify-between p-4 border-b border-gray-100 last:border-b-0"
                    >
                        <div className="flex items-center gap-4">
                            <img
                                src={product.image || "https://via.placeholder.com/150"}
                                alt={product.name || "Product"}
                                className="w-20 h-24 object-cover rounded-md"
                            />
                            <div>
                                <h3 className="font-semibold text-gray-800">{product.name}</h3>
                                <p className="text-sm text-gray-500">
                                    {product.size} | {product.color}
                                </p>
                                <div className="flex items-center mt-2 border rounded-md w-fit">
                                    <button 
                                        onClick={() => handleUpdateQuantity(product, 'minus')}
                                        className="px-3 py-1 text-gray-600 hover:bg-gray-100 transition"
                                    >
                                        -
                                    </button>
                                    <span className="px-3 py-1 text-sm font-medium">{product.quantity}</span>
                                    <button 
                                        onClick={() => handleUpdateQuantity(product, 'plus')}
                                        className="px-3 py-1 text-gray-600 hover:bg-gray-100 transition"
                                    >
                                        +
                                    </button>  
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-2">
                            <p className="font-semibold text-gray-900">
                                ₹{Number(product.price).toLocaleString()}
                            </p>
                            <button 
                                onClick={() => handleRemoveItem(product)}
                                className="text-red-500 hover:text-red-700 transition p-1"
                            >
                                <RiDeleteBin2Fill className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default CartContent;