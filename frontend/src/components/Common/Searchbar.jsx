import React, { useState } from "react";
import { HiMagnifyingGlass, HiMiniXMark } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
// FIX: Corrected import path from "../../" to "../../../" (3 levels up)
import { fetchProductsByCollection, setFilters } from "../../../redux/slice/productsSlice";

const Searchbar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSearchToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    
    // Dispatch setFilters to update Redux state
    dispatch(setFilters({ search: searchTerm }));
    
    // Use the correct action name 'fetchProductsByCollection'
    // We pass 'all' as the collection since we are navigating to /collection/all
    dispatch(fetchProductsByCollection({ search: searchTerm, collection: "all" }));
    
    // Navigate to the collection page with the search query
    navigate(`/collection/all?search=${encodeURIComponent(searchTerm)}`);

    // Clear and close
    setIsOpen(false);
  };

  return (
    <div
      className={`flex items-center justify-center w-full transition-all duration-300 ${
        isOpen ? "absolute top-0 left-0 w-full bg-white h-24 z-50 shadow-md" : "w-auto"
      }`}
    >
      {isOpen ? (
        <form onSubmit={handleSearch} className="relative flex items-center justify-center w-full px-4">
          <div className="relative w-full md:w-1/2">
            <input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-100 px-4 py-2 pr-10 rounded-lg focus:outline-none w-full placeholder:text-gray-600 focus:ring-2 focus:ring-black"
            />
            {/* Search Icon / Submit Button */}
            <button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-black"
            >
              <HiMagnifyingGlass className="h-5 w-5" />
            </button>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={handleSearchToggle}
            className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-black"
          >
            <HiMiniXMark className="h-6 w-6" />
          </button>
        </form>
      ) : (
        <button onClick={handleSearchToggle}>
          <HiMagnifyingGlass className="h-6 w-6" />
        </button>
      )}
    </div>
  );
};

export default Searchbar;