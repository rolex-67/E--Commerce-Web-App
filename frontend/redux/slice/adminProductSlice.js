import { createSlice,createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL=`${import.meta.env.VITE_BACKEND_URL}/api/admin/products`;
const USER_TOKEN=`Bearer ${localStorage.getItem("userToken")}`;
//async thunk to fetch admin products
export const fetchAdminProducts=createAsyncThunk(
    "adminProducts/fetchProducts", async () => {
        const response=await axios.get(
            `${API_URL}`,{
                headers:{   
                    Authorization: USER_TOKEN,
                },
            }
        );
        return response.data;
    }
);

//async furnction to create a new products
export const createProduct=createAsyncThunk(
    "adminProducts/createProduct", async (productData) => {
        const response=await axios.post(
            `${API_URL}`, productData,{
                headers:{   
                    Authorization: USER_TOKEN,
                },
            }
        );
        return response.data;
    }
);

//async thunl k to update a product
export const updateProduct=createAsyncThunk(
    "adminProducts/updateProduct", async ({productId, updatedData}) => {
        const response=await axios.put(
            `${API_URL}/${productId}`, updatedData,{
                headers:{
                    Authorization: USER_TOKEN,
                },
            }   
        );
        return response.data;
    }
);

//aync thunk to delete a product
export const deleteProduct=createAsyncThunk(
    "adminProducts/deleteProduct", async (productId) => {
        const response=await axios.delete(
            // FIX (CRITICAL): Corrected the URL to use API_URL + productId (assuming the route is /api/admin/products/:id)
            `${API_URL}/${productId}`,{ 
                headers:{
                    Authorization: USER_TOKEN,
                },
            }
        );
        return productId; // Return the ID to filter by
    }
);

const adminProductSlice=createSlice({
    name:"adminProducts",
    initialState:{
        products:[],
        loading:false,
        error:null,
    },  
    reducers:{},
    extraReducers:(builder) => {
        builder
        .addCase(fetchAdminProducts.pending,(state) => {
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(fetchAdminProducts.fulfilled,(state, action) => {
            state.loading=false;
            state.products=action.payload;
        }
        )   
        .addCase(fetchAdminProducts.rejected,(state, action) => {
            state.loading=false;
            state.error=action.error.message;
        }
        )
        .addCase(createProduct.pending,(state) => {
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(createProduct.fulfilled,(state, action) => {
            state.loading=false;
            state.products.push(action.payload);
        }
        )

        .addCase(createProduct.rejected,(state, action) => {
            state.loading=false;
            state.error=action.error.message;
        }
        )
        .addCase(updateProduct.pending,(state) => {
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(updateProduct.fulfilled,(state, action) => {
            state.loading=false;    
            const index=state.products.findIndex(
                (product) => product._id===action.payload._id // FIX: Filter using _id instead of id
            );  
            if(index!==-1){     
                state.products[index]=action.payload;
            }
        }   
        )
        .addCase(updateProduct.rejected,(state, action) => {
            state.loading=false;
            state.error=action.error.message;
        }
        )
        .addCase(deleteProduct.pending,(state) => {
            state.loading=true;
            state.error=null;
        }
        )
        .addCase(deleteProduct.fulfilled,(state, action) => {
            state.loading=false;
            // FIX (CRITICAL): Ensure we filter by the payload which is the deleted productId
            state.products=state.products.filter(
                (product) => product._id!==action.payload
            );
        }
        )
        .addCase(deleteProduct.rejected,(state, action) => {
            state.loading=false;
            state.error=action.error.message;
        }
        );
    },
});

export default adminProductSlice.reducer;