import { createSlice,createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "sonner";

//Async thunk to place an  user order
export const fetchUserOrders=createAsyncThunk(
    "order/fetchUserOrders",
    async({userID,guestID},{rejectWithValue})=>{
        try {
            const response=await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/my-orders`,
                {
                    headers:{
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );
            return response.data;
        }
        catch (error) {
            console.error("Error fetching user orders:",error);
            return rejectWithValue(error.response.data);
        }
    }
);

//Async thunk to fetch order details by iD
export const fetchOrderDetails=createAsyncThunk(
    "order/fetchOrderDetails",
    async({orderID},{rejectWithValue})=>{
        try {
            const response=await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/${orderID}`,
                {
                    headers:{
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );
            return response.data;
        }
        catch (error) {
            console.error("Error fetching order details:",error);
            return rejectWithValue(error.response.data);
        }
    }
);


const orderSlice=createSlice({
    name:"orders",
    initialState:{
        orders:[],
        totalOrders:0,
        orderDetails:null,
        loading:false,
        error:null,
    },
    reducers:{
    },
    extraReducers:(builder)=>{
        builder
        .addCase(fetchUserOrders.pending,(state)=>{
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(fetchUserOrders.fulfilled,(state,action)=>{
            state.loading=false;
            state.orders=action.payload;
        }
        )
        .addCase(fetchUserOrders.rejected,(state,action)=>{
            state.loading=false;
            // FIX: Standardized error access using optional chaining
            state.error=action.payload?.message || "Failed to fetch orders"; 
        }
        )
        .addCase(fetchOrderDetails.pending,(state)=>{
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(fetchOrderDetails.fulfilled,(state,action)=>{
            state.loading=false;
            state.orderDetails=action.payload;
        }
        )
        .addCase(fetchOrderDetails.rejected,(state,action)=>{
            state.loading=false;
            // FIX: Standardized error access using optional chaining
            state.error=action.payload?.message || "Failed to fetch order details"; 
        }
        );
    }
});

export default orderSlice.reducer;