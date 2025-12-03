import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Initial state
const userFromStorage = localStorage.getItem("userInfo")
  ? JSON.parse(localStorage.getItem("userInfo"))
  : null;

//Check for an existing guestID in the localStorage or generate a new
const initialGuestID =
  localStorage.getItem("guestID") || `guest_${new Date().getTime()}`;
localStorage.setItem("guestID", initialGuestID);


//Initial state
const initialState = {
  userInfo: userFromStorage,
  guestID: initialGuestID,
  loading: false,
  error: null,
};

//Async Thunk for user login
export const loginUser = createAsyncThunk(
  "auth/loginUser",async (userData,{ rejectWithValue }) => {    
    try {
        const response =await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/users/login`,userData);
        localStorage.setItem("userInfo", JSON.stringify(response.data.user));
        localStorage.setItem("userToken", response.data.token);
        return response.data.user;
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
  }
);  


//Async Thunk for user Register
export const registerUser = createAsyncThunk(
  "auth/registerUser",async (userData,{ rejectWithValue }) => {    
    try {
        const response =await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/users/register`,userData);
        localStorage.setItem("userInfo", JSON.stringify(response.data.user));
        localStorage.setItem("userToken", response.data.token);
        return response.data.user;
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
  }
);  

//Auth Slice
const authSlice = createSlice({
  name: "auth",
    initialState,
    reducers: {
      logout: (state) => {
        state.userInfo = null;
        state.guestID=`guest_${new Date().getTime()}`;
        localStorage.removeItem("userInfo");
        localStorage.removeItem("userToken");
        localStorage.setItem("guestID", state.guestID);
      },
      generateNewGuestID: (state) => {
        state.guestID = `guest_${new Date().getTime()}`;
        localStorage.setItem("guestID", state.guestID);
      },
    },
    extraReducers: (builder) => {
        builder.addCase(loginUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(loginUser.fulfilled, (state, action) => {
            state.loading = false;
            state.userInfo = action.payload;
        });
        builder.addCase(loginUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload.message || "Login failed";
        });
        builder.addCase(registerUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(registerUser.fulfilled, (state, action) => {
            state.loading = false;
            state.userInfo = action.payload;
        });
        builder.addCase(registerUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload.message || "Login failed";
        });
    },
});

export const { logout,generateNewGuestID } = authSlice.actions;
export default authSlice.reducer;