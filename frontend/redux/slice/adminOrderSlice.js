import { createSlice,createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

//Fetch all orders(admin only)
export const fetchAllOrders=createAsyncThunk(
    "adminOrders/fetchAllOrders", async (_DO_NOT_USE_ActionTypes, {rejectWithValue}) => {
        try {
            const response=await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/admin/orders`,{
                    headers:{
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );  
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

//Fetch order deilvery status
export const updateOrderStatus=createAsyncThunk(
    "adminOrders/updateOrderStatus", async ({orderId, status}, {rejectWithValue}) => {
        try {
            const response=await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/admin/orders/${orderId}`, {status},{
                    headers:{
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );
            return response.data;
        }
        catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);


//Delete order
export const deleteOrder=createAsyncThunk(
    "adminOrders/deleteOrder", async (orderId, {rejectWithValue}) => {
        try {
            const response=await axios.delete(
                `${import.meta.env.VITE_BACKEND_URL}/api/admin/orders/${orderId}`,{
                    headers:{
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,   
                    },
                }
            );
            return orderId;
        }
        catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

const adminOrderSlice=createSlice({
    name:"adminOrders",
    initialState:{
        orders:[],
        totalOrders:0,
        totalSales:0,
        loading:false,
        error:null,
    },
    reducers:{},
    extraReducers:(builder) => {
        builder
        .addCase(fetchAllOrders.pending, (state) => {
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(fetchAllOrders.fulfilled, (state, action) => {
            state.loading=false;
            state.orders=action.payload;
            state.totalOrders=action.payload.length;
            state.totalSales=action.payload.reduce((total, order) => total + order.totalPrice, 0);
        })
        .addCase(fetchAllOrders.rejected, (state, action) => {
            state.loading=false;
            state.error=action.payload;
        }
        )
        .addCase(updateOrderStatus.pending, (state) => {
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(updateOrderStatus.fulfilled, (state, action) => {
            const updatedOrder=action.payload;  
            const orderindex=state.orders.findIndex((order) => order._id===updatedOrder._id);
            if (orderindex!==-1) {
                state.orders[orderindex]=updatedOrder
            }
        }
        )
        .addCase(updateOrderStatus.rejected, (state, action) => {
            state.loading=false;
            state.error=action.payload;
        }
        )
        .addCase(deleteOrder.pending, (state) => {
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(deleteOrder.fulfilled, (state, action) => {
            state.loading=false;
            state.orders=state.orders.filter((order) => order._id!==action.payload);
            state.totalOrders=state.orders.length;
        }
        )
        .addCase(deleteOrder.rejected, (state, action) => {
            state.loading=false;
            state.error=action.payload;
        }
        )
    },
});


export default adminOrderSlice.reducer;