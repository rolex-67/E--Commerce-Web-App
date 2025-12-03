import {configureStore} from '@reduxjs/toolkit';
import authReducer from "./slice/authSlice.js";
import productsReducer from "./slice/productsSlice.js";
import cartReducer from "./slice/cartSlice.js";
import checkoutReducer from "./slice/checkoutSlice.js";
import orderReducer from "./slice/orderSlice.js";
import adminReducer from "./slice/adminSlice.js";
import adminProductReducer from "./slice/adminProductSlice.js";
import adminOrderReducer from "./slice/adminOrderSlice.js";

const store = configureStore({

    reducer:{
        // Add your slices here
        auth: authReducer,
        products: productsReducer,
        cart: cartReducer,
        checkout: checkoutReducer,
        orders: orderReducer,
        admin: adminReducer,
        adminProducts: adminProductReducer,
        adminOrders: adminOrderReducer,
    }
});
export default store;