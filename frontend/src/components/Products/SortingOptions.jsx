import React from 'react'
import { useEffect, useState } from 'react'
// 🐛 FIX 1: Import useSearchParams from react-router-dom (must be installed in your project)
import { useSearchParams } from 'react-router-dom'; 


const SortingOptions = () => {
    // 🐛 FIX 2: Use the useSearchParams hook instead of useState
    const [searchParams, setSearchParams] = useSearchParams();
    
    const handleSortChange = (e) => {
        const sortBy = e.target.value
        
        // Use the set method on the URLSearchParams object
        // 🐛 FIX 3: Use the setter function from the hook to update the URL
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.set("sortBy", sortBy);
        setSearchParams(newSearchParams);

        // Optional: If you want to remove the param when "Default" is selected
        // if (sortBy === "default" || sortBy === "") {
        //     newSearchParams.delete("sortBy");
        // }
    }

    return (
        <div className='mb-4 flex items-center justify-end' >
            <select 
                onChange={handleSortChange} 
                name="Sort" // Added name attribute for clarity
                id="Sort" 
                className='border p-2 rounded-md focus:outline-none' 
                // 🐛 FIX 4: Corrected case in 'SortBy' and ensured fallback is an empty string
                value={searchParams.get("sortBy") || ""} 
            >
                {/* Changed value to empty string for "Default" */}
                <option value="">Default</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDsc">Price: High to Low</option>
                <option value="popularity">Popularity</option>
            </select>
        </div>
    )
}

export default SortingOptions