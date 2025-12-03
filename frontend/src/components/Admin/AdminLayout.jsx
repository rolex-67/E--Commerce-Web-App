import React from 'react'
import { FaBars } from 'react-icons/fa6'
import { useState,useRef,useEffect } from 'react'
import AdminSidebar from './AdminSidebar'
import { Outlet } from 'react-router-dom'

const AdminLayout = () => {

    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const toggleSidebAR=() => {
      setIsSidebarOpen(!isSidebarOpen)
    }
    


  return (
    <div className='min-h-screen flex'> 
        
        {/* Mobile Header (z-index 20) */}
         <div className="flex md:hidden p-4 bg-gray-900 text-white z-20 w-full fixed top-0">
            <button onClick={toggleSidebAR}>
                <FaBars size={24} />
            </button>
            <h1 className=' ml-4 text-xl font-medium '>Admin Dashboard</h1>
         </div>

        {/* Overlay for mobile */}
        {/* 🐛 FIX 1 (CRITICAL): Set z-index to a lower value than the sidebar (z-10) */}
         {isSidebarOpen && (
            <div className='fixed inset-0 z-10 bg-black bg-opacity-50 md:hidden' onClick={toggleSidebAR} ></div>
         )} 

         {/* Sidebar Container */}
         {/* 🐛 FIX 2 (CRITICAL): Ensure sidebar has the highest z-index (z-30) */}
         <div className={`
                bg-gray-900 w-64 min-h-screen text-white z-30 
                
                /* Mobile (Small Screens) Logic */
                fixed inset-y-0 transform transition-transform duration-300
                ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} 
                
                /* Desktop Logic */
                md:relative md:translate-x-0 md:block
             `}>
            {/* Sidebar */}
            <AdminSidebar/> 
         </div>

         {/* Main Content */}
         <div className="flex-grow p-6 overflow-auto mt-[64px] md:mt-0"> 
            <Outlet/>
         </div>


    </div>
  )
}

export default AdminLayout