import React from 'react'
import { useState, useEffect, useRef } from 'react'
import { FaFilter } from "react-icons/fa";

import SortingOptions from '../components/Products/SortingOptions';
import ProductsGrid from '../components/Products/ProductsGrid';
import FilterSidebar from '../components/Products/FilterSidebar';
import { useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
// FIX: Corrected import path and module name to match Redux slice structure
import { fetchProductsByCollection } from '../../redux/slice/productsSlice'; 

const CollectionPage = () => {
    const {collection}=useParams();
    const [searchParams]=useSearchParams();
    const dispatch=useDispatch();
    const {products,loading,error}=useSelector((state)=>state.products);
    const queryParams=Object.fromEntries([...searchParams])

    // const [products, setProducts] = useState([]) 
    const sidebarRef = useRef(null)
    const [isSidebaropen, setIsSidebaropen] = useState(false)

    useEffect(() => {
        dispatch(fetchProductsByCollection({collection,...queryParams}))
    }, [dispatch, collection, searchParams])

    const togglesidebar = () => {
        setIsSidebaropen(!isSidebaropen)
    }


    const handleclickoutside = (e) => { 
    
        if(sidebarRef.current && !sidebarRef.current.contains(e.target)){
            setIsSidebaropen(false)
        }
    }

    useEffect(() => {
        document.addEventListener("mousedown", handleclickoutside)
        
        // Cleanup function runs on component unmount
        return () => {
            document.removeEventListener("mousedown", handleclickoutside)
        }
    }, []) // Empty dependency array ensures it runs once on mount/unmount

    // ... (Product fetching useEffect remains the same)
   
    
    return (
        <div className='flex flex-col lg:flex-row'>
            {/* Mobile filter */}
            <button 
                onClick={togglesidebar} 
                className='lg:hidden border p-2 flex justify-center items-center'
            >
                <FaFilter className='mr-2'/>Filters
            </button>
            
            {/* Filter Sidebar */}
            {/* 🐛 FIX 4: Corrected fixed positioning typo 'insert-y-0' to 'inset-y-0' */}
            <div 
                ref={sidebarRef} 
                className={`${isSidebaropen ? "translate-x-0 " : "translate-x-full"} fixed inset-y-0 z-50 right-0 w-64 bg-white overflow-y-auto transition-transform duration-300 lg:static lg:translate-x-0 lg:w-1/4`} 
                // Changed 'left-0' to 'right-0' and adjusted width to make sidebar open from the right (more typical for mobile overlays) or occupy 1/4 on desktop.
            >
                <FilterSidebar/>
            </div>
            
            <div className="flex-grow p-4 lg:w-3/4"> 
                <h2 className='text-2xl uppercase mb-4'>All Collections</h2>

                {/* sorting options */}
                <SortingOptions/>

                {/* Product Grid */}
                {/* 🐛 FIX 5: Use 'products' (lowercase) to pass the state variable */}
                <ProductsGrid products={products} loading={loading} error={error} /> 
            </div>
        </div>
    )
}

export default CollectionPage