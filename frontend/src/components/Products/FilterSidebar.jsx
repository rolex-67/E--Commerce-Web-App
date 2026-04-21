import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom';

const FilterSidebar = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate=useNavigate()


    const [Filters, setFilters] = useState(
        // ... (Filters state remains the same)
        {
            category: "",
            gender: "",
            color: "",
            size: [],
            material: [],
            brand: [],
            minPrice: 0,
            maxPrice: 10000,
        }
    )
    const [priceRange, setPriceRange] = useState([0, 10000])
    const categories = ["Top Wear", "Bottom Wear"]
    const colors = [
        "Red", "Blue", "Black", "Green", "Yellow", "Gray", "White", "Pink", "Beige", "Navy"
    ]
    const sizes = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"]
    const materials = [
        "Cotton", "Wool", "Denim", "Polyester", "Silk", "Linen", "Viscose", "Fleece",
    ];
    const brands = [
        "Urban Threads", "Modern Fit", "Street Style", "Beach Breeze", "Fashionista", "ChicStyle",
    ];
    const genders = ["Men", "Women"]


    const handleFilterChange = (e) => {
        const { name, value, checked, type } = e.target;

        console.log(`Filter Type: ${type}, Name: ${name}, Value: ${value}, Checked: ${checked}`);

        setFilters(prevFilters => {
            if (type === 'checkbox') {
                const currentArray = prevFilters[name];
                const newArray = checked
                    ? [...currentArray, value]
                    : currentArray.filter(item => item !== value);

                const newFilterState = { ...prevFilters, [name]: newArray };
                updateurlparams(newFilterState); // Apply immediately for instant filtering
                return newFilterState;
            }

            if (name === 'priceRange') {
                const newMaxPrice = Number(value);
                setPriceRange([prevFilters.minPrice, newMaxPrice]);
                const newFilterState = { ...prevFilters, maxPrice: newMaxPrice };
                updateurlparams(newFilterState);
                return newFilterState;
            }

            // Handle radio buttons (category, gender)
            const newFilterState = { ...prevFilters, [name]: value };
            updateurlparams(newFilterState);
            return newFilterState;
        });
    };

    // 🐛 FIX 2: Dedicated click handler for Color 
    const handleColorClick = (colorValue) => {
        // If the color is already selected, unselect it (set to "")
        const newColor = Filters.color === colorValue ? "" : colorValue;

        const newFilterState = { ...Filters, color: newColor };
        setFilters(newFilterState);
        updateurlparams(newFilterState);
    };

    // Removed obsolete applyFilters since we apply on every change now
    
    // FIX: Central function to construct URL parameters correctly
    const updateurlparams = (currentFilters) => {
      const params = new URLSearchParams();
      
      Object.keys(currentFilters).forEach((key) => {
        const value = currentFilters[key];

        // Handles arrays (size, material, brand) by joining them with commas
        if (Array.isArray(value) && value.length > 0) {
          params.append(key, value.join(","));
          return;
        }
        
        // Handles strings (category, gender, color)
        if (typeof value === "string" && value) {
          params.append(key, value);
          return;
        }
        
        // Handles price ranges (minPrice, maxPrice)
        if (key === 'minPrice' && value !== 0) {
          params.append(key, value);
        }
        if (key === 'maxPrice' && value !== 10000) {
          params.append(key, value);
        }
      });
      
      setSearchParams(params);
      navigate(`?${params.toString()}`, { replace: true });
    }
    
    // This handles the initial load from URL params
    useEffect(() => {
        const params = Object.fromEntries(searchParams.entries());

        const newFilters = {
            category: params.category || "",
            gender: params.gender || "",
            color: params.color || "",
            size: params.size ? params.size.split(",").filter(s => s) : [],
            material: params.material ? params.material.split(",").filter(m => m) : [],
            brand: params.brand ? params.brand.split(",").filter(b => b) : [],
            minPrice: Number(params.minPrice) || 0,
            maxPrice: Number(params.maxPrice) || 10000,
        };

        setFilters(newFilters);
        setPriceRange([newFilters.minPrice, newFilters.maxPrice]);
    }, [searchParams]);

    const handlePriceChagen=(e) => {
      const newPrice=Number(e.target.value)
      const newFilters={...Filters,minPrice:0,maxPrice:newPrice}
      setPriceRange([0,newPrice])
      setFilters(newFilters)
      updateurlparams(newFilters)
    }
    
    


    return (
        <div className='p-4'>
            <h3 className='text-xl font-medium text-gray-800 mb-4'>Filter</h3>

            {/* Category Filter (Radio) - Uses handleFilterChange */}
            <div className="mb-6">
                <label htmlFor="category-filter" className=' block text-gray-600 font-medium mb-2'>Category</label>
                {categories.map((category) => (
                    <div key={category} className='flex items-center mb-1 '>
                        <input
                            id={`category-${category}`}
                            type="radio"
                            name='category'
                            value={category}
                            checked={Filters.category === category}
                            onChange={handleFilterChange} // 🐛 FIX 3: Uses unified handler
                            className='mr-2 h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300'
                        />
                        <span className='text-gray-700 '>{category}</span>
                    </div>
                ))}
            </div>

            {/* Gender Filter (Radio) - Uses handleFilterChange */}
            <div className="mb-6">
                <label htmlFor="gender-filter" className=' block text-gray-600 font-medium mb-2'>Gender</label>
                {genders.map((gender) => (
                    <div key={gender} className='flex items-center mb-1 '>
                        <input
                            id={`gender-${gender}`}
                            type="radio"
                            name='gender'
                            value={gender}
                            checked={Filters.gender === gender}
                            onChange={handleFilterChange} // 🐛 FIX 3: Uses unified handler
                            className='mr-2 h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300'
                        />
                        <span className='text-gray-700 '>{gender}</span>
                    </div>
                ))}
            </div>

            {/* Color section (Button) - Uses handleColorClick */}
            <div className="mb-6 ">
                <label htmlFor="color-filter" className='text-gray-600 font-medium mb-2'>Color </label>
                <div className="flex flex-wrap gap-2">
                    {colors.map(color => (
                        <button
                            key={color}
                            name='color'
                            value={color}
                            onClick={() => handleColorClick(color)} // 🐛 FIX 4: Uses dedicated handler for logging and state update
                            className={`w-8 h-8 rounded-full border-2 border-gray-300 cursor-pointer transition hover:scale-105 ${Filters.color === color ? 'border-black ring-2 ring-black' : ''
                                }`}
                            style={{ backgroundColor: color.toLowerCase() }}
                        ></button>
                    ))}
                </div>
            </div>

            {/* Size filter (Checkbox) - Uses handleFilterChange */}
            <div className="mb-6">
                <label htmlFor="size-filter" className='block text-gray-600 font-medium mb-2'>Size</label>
                {sizes.map((size) => (
                    <div key={size} className='flex items-center mb-1'>
                        <input
                            id={`size-${size}`}
                            type="checkbox"
                            name='size'
                            value={size}
                            checked={Filters.size.includes(size)}
                            onChange={handleFilterChange} // 🐛 FIX 3: Uses unified handler
                            className='mr-2 w-4 h-4 text-blue-500 focus:ring-blue-400 border-gray-300'
                        />
                        <span className='text-gray-700'>{size}</span>
                    </div>
                ))}
            </div>


            {/* Material filter (Checkbox) - Uses handleFilterChange */}
            <div className="mb-6">
                <label htmlFor="material-filter" className='block text-gray-600 font-medium mb-2'>Material</label>
                {materials.map((material) => (
                    <div key={material} className='flex items-center mb-1'>
                        <input
                            id={`material-${material}`}
                            type="checkbox"
                            name='material'
                            value={material}
                            checked={Filters.material.includes(material)}
                            onChange={handleFilterChange} // 🐛 FIX 3: Uses unified handler
                            className='mr-2 w-4 h-4 text-blue-500 focus:ring-blue-400 border-gray-300'
                        />
                        <span className='text-gray-700'>{material}</span>
                    </div>
                ))}
            </div>


            {/* Brand filter (Checkbox) - Uses handleFilterChange */}
            <div className="mb-6">
                <label htmlFor="brand-filter" className='block text-gray-600 font-medium mb-2'>Brand</label>
                {brands.map((brand) => (
                    <div key={brand} className='flex items-center mb-1'>
                        <input
                            id={`brand-${brand}`}
                            type="checkbox"
                            name='brand'
                            value={brand}
                            checked={Filters.brand.includes(brand)}
                            onChange={handleFilterChange} // 🐛 FIX 3: Uses unified handler
                            className='mr-2 w-4 h-4 text-blue-500 focus:ring-blue-400 border-gray-300'
                        />
                        <span className='text-gray-700'>{brand}</span>
                    </div>
                ))}
            </div>


            {/* Price range filter (Range) - Uses handleFilterChange */}
            <div className="mb-8">
                <label htmlFor="price-range" className='text-gray-600 font-medium mb-2 block'>
                    Price Range: ₹{Filters.minPrice} - ₹{Filters.maxPrice}
                </label>
                <input
                    id="price-range"
                    type="range"
                    name='priceRange'
                    min={0}
                    max={10000}
                    className='w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer'
                    onChange={handlePriceChagen} // 🐛 FIX 3: Uses unified handler
                    value={priceRange[1]}
                />
                <div className="flex justify-between text-gray-600 mt-2">
                    <span>₹0</span>
                    <span>₹{Filters.maxPrice}</span>
                </div>
            </div>


            <button
                onClick={() => updateurlparams(Filters)} // FIX: Removed original applyFilters function and used the central update function
                className="w-full bg-black text-white py-2 rounded-lg mt-4 hover:bg-gray-800 transition"
            >
                Apply Filters
            </button>
        </div>
    );
}

export default FilterSidebar