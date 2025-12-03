import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

const ProtectedRoute = ({children, role}) => {
    // FIX: Access the user object via the correct Redux state key 'userInfo'
    const { userInfo: user } = useSelector((state) => state.auth); 
    
    // 1. Check if user is logged in
    if(!user){
        return <Navigate to="/login" replace />
    }
    
    // 2. Check if the user has the required role
    // NOTE: In your authSlice, the state uses 'userInfo' for the user object.
    if(role && user.role !== role){
        // Redirect if role required (e.g., "admin") but user is not that role
        return <Navigate to="/" replace />; 
    }
    
    return children
}

export default ProtectedRoute