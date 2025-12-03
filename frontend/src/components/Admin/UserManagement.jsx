import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
// FIX 1: Assuming this is the correct relative path to your admin slice
import { fetchUsers, addUser, deleteUser, updateUser } from '../../../redux/slice/adminSlice'; 

const UserManagement = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    // FIX 2: Correctly map user object from userInfo
    const { userInfo: authUser } = useSelector((state) => state.auth); 
    const { users, loading, error } = useSelector((state) => state.admin); // FIX 3: Use 'admin' slice name

    // Local state for the Add New User form
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "customer",
    });

    // Fetch users and enforce admin role check on mount
    useEffect(() => {
        // Enforce Admin Role check
        if (!authUser || authUser.role !== "admin") {
            navigate("/");
            return;
        }
        
        // Fetch users only if not currently loading and if data is missing
        if (!loading && users.length === 0) {
             dispatch(fetchUsers());
        }
       
    }, [authUser, navigate, dispatch, loading, users.length]);


    const handlechange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Dispatch Redux thunk to add user
        dispatch(addUser(formData)).unwrap()
          .then(() => {
             // Reset Form on successful addition
            setFormData({
                name: "",
                email: "",
                password: "",
                role: "customer",
            });
            console.log("New User Added:", formData.email);
          })
          .catch((err) => {
            console.error("Error adding user:", err);
            // Alert user about the failure
          });
    };

    const handleRoleChange = (userId, newRole) => {
        // Dispatch Redux thunk to update user role
        dispatch(updateUser({ userId, updatedData: { role: newRole } }));
    };

    const handleDeleteUser = (userId) => {
        // FIX 4: Use custom modal or toast notification instead of window.confirm
        if (window.confirm("Are you sure you want to delete this user?")) { 
            dispatch(deleteUser(userId));
        }
    };
    
    // Fallback while loading
    if (loading) {
        return <div className='text-center py-10'>Loading user data...</div>;
    }
    
    // Fallback if data fetch resulted in an error
    if (error) {
        return <div className='text-center py-10 text-red-500'>Error loading users: {error}</div>;
    }

    return (
        <div className='max-w-7xl mx-auto p-6'>
            <h2 className=' text-2xl font-bold mb-4'>User Management</h2>
            
            {/* Add New User Form */}
            <div className='bg-gray-50 p-6 rounded-lg mb-8 shadow-sm'>
                <h3 className=' text-lg font-bold mb-4'>Add New User</h3>
                <form onSubmit={handleSubmit}>
                    <div className='mb-4'>
                        <label htmlFor="name" className='block text-gray-700 mb-1'>Name</label>
                        <input type="text" id="name" name='name' value={formData.name} onChange={handlechange} className='w-full p-2 border rounded' required />
                    </div>
                    <div className='mb-4'>
                        <label htmlFor="email" className='block text-gray-700 mb-1'>Email</label>
                        <input type="email" id="email" name='email' value={formData.email} onChange={handlechange} className='w-full p-2 border rounded' required />
                    </div>
                    <div className='mb-4'>
                        
                        <label htmlFor="password" className='block text-gray-700 mb-1'>Password</label>
                        <input type="password" id="password" name='password' value={formData.password} onChange={handlechange} className='w-full p-2 border rounded' required />
                    </div>
                    <div className='mb-4'>
                        <label htmlFor="role" className='block text-gray-700 mb-1'>Role</label>
                        <select name="role" id="role" value={formData.role} onChange={handlechange} className='w-full p-2 border rounded'>
                            <option value="customer">Customer</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button type='submit' className='bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 transition'>Add User</button>
                </form>
            </div>

            {/* User List Management */}
            <div className='overflow-x-auto shadow-md sm:rounded-lg'>
                <table className='min-w-full text-left text-gray-500'>
                    <thead className='bg-gray-100 text-xs uppercase text-gray-700'>
                        <tr>
                            <th className='py-3 px-4'>Name</th>
                            <th className='py-3 px-4'>Email</th>
                            <th className='py-3 px-4'>Role</th>
                            <th className='py-3 px-4'>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {/* FIX 5: Map over the actual fetched users array */}
                        {users.map((user)=> (
                            <tr key={user._id} className='border-b hover:bg-gray-50'>
                                <td className='p-4 font-medium text-gray-900 whitespace-nowrap'>
                                    {user.name}
                                </td>
                                <td className='p-4'>{user.email}</td>
                                <td className='p-4'>
                                    <select 
                                        value={user.role} 
                                        onChange={(e)=> handleRoleChange(user._id, e.target.value)} 
                                        className='p-2 border rounded'
                                        // Disable role change for the current authenticated user (safety)
                                        disabled={user._id === authUser?._id}
                                    >
                                        <option value="customer">Customer</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </td>

                                <td className='p-4'>
                                    <button 
                                        onClick={()=>handleDeleteUser(user._id)} 
                                        // FIX 6: Add text label to the delete button
                                        className='bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600'
                                        disabled={user._id === authUser?._id} // Prevent deleting self
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default UserManagement;