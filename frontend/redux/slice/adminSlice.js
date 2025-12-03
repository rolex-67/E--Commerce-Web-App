import {
  createSlice,
  createAsyncThunk,
  isRejectedWithValue,
} from "@reduxjs/toolkit";
import axios from "axios";

//fetch all users (admin only)
export const fetchUsers = createAsyncThunk("admin/fetchUsers", async () => {
  const response = await axios.get(
    `${import.meta.env.VITE_BACKEND_URL}/api/admin/users`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    }
  );
  return response.data;
});

//Add the create user actionexport
export const addUser = createAsyncThunk("admin/addUser", async (userData) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/api/admin/users`,
      userData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    // FIX: Corrected typo in rejection function name
    return rejectWithValue(error.response.data); 
  }
});
///Update user info
export const updateUser = createAsyncThunk(
  "admin/updateUser",
  async ({ userId, updatedData }, { rejectWithValue }) => { // Added rejectWithValue to context
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/users/${userId}`,
        // FIX: Passed the correct updatedData object
        updatedData, 
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
      );
      // FIX (CRITICAL): The backend route returns the user object in the data field, not response.user
      return response.data.user || response.data; 
    } catch (error) {
      // FIX: Corrected typo in rejection function name
      return rejectWithValue(error.response.data);
    }
  }
);

//Delete user
export const deleteUser = createAsyncThunk(
  "admin/deleteUser",
  async (userId) => {
    await axios.delete(
      `${import.meta.env.VITE_BACKEND_URL}/api/admin/users/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      }
    );
    return userId;
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    users: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const updatedUser = action.payload;
        // FIX: Add safety check in case payload is still undefined or null
        if (!updatedUser || !updatedUser._id) {
            console.warn("Update fulfilled but no valid user ID returned.");
            return;
        }

        const userIndex = state.users.findIndex(
          (user) => user._id === updatedUser._id 
        );
        if (userIndex !== -1) {
          state.users[userIndex] = {
            ...state.users[userIndex],
            ...updatedUser,
          };
        }
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        // FIX: Assuming user ID to filter by is MongoDB '_id'
        state.users = state.users.filter((user) => user._id !== action.payload);
      })
      .addCase(addUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users.push(action.payload);
      })
      .addCase(addUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload.message;
      });
  },
});

export default adminSlice.reducer;