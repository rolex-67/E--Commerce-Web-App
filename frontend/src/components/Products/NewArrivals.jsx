import React, { useRef, useState,useEffect } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import axios from "axios";
import {Link} from "react-router-dom";

const NewArrivals = () => {
  const scrollref = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [canscrollleft, setCanscrollleft] = useState(false);
  const [canscrollright, setCanscrollright] = useState(true);

  const [newArrivals, setNewArrivals] = useState([]);

  useEffect(() => {
    // Fetch new arrivals data from API or use static data
    const fetchNewArrivals = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/products/new-arrivals`);
        const data = await response.json();
        setNewArrivals(data);
      } catch (error) {
        console.error("Error fetching new arrivals:", error);
        // Optionally set newArrivals to an empty array on error to prevent render issues
        setNewArrivals([]);
      }
    };
    fetchNewArrivals();
  }, []);

  
  

  const handleMouseDown = (e) => {
    // Check if scrollref.current exists before accessing its properties
    if (!scrollref.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollref.current.offsetLeft);
    setScrollLeft(scrollref.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !scrollref.current) return;
    e.preventDefault();
    const x = e.pageX - scrollref.current.offsetLeft;
    const walk = (x - startX) * 2; // multiplier = scroll speed
    scrollref.current.scrollLeft = scrollLeft - walk;
  };

  const scroll = (direction) => {
    // Check if scrollref.current exists before accessing its properties
    if (!scrollref.current) return;
    const scrollamount = direction === "left" ? -300 : 300;
    scrollref.current.scrollBy({ left: scrollamount, behavior: "smooth" });
  };

  const updatescrollbutton = () => {
    const container = scrollref.current;
    if (container) {
      const leftscroll = container.scrollLeft;
      const rightscrollable =
        container.scrollWidth > leftscroll + container.clientWidth;

      setCanscrollleft(leftscroll > 0);
      setCanscrollright(rightscrollable);

      console.log({
        scrollLeft: container.scrollLeft,
        clientWidth: container.clientWidth,
        containerScrollwidth: container.scrollWidth,
      });
    }
  };

  useEffect(() => {
    const container=scrollref.current
    if(container){
      container.addEventListener("scroll",updatescrollbutton);
      updatescrollbutton()
      return()=>container.removeEventListener("scroll",updatescrollbutton)
    }
  }, [newArrivals]);
  

  return (
    <section>
      <div className="container mx-auto text-center mb-10 relative ">
        <h2 className="text-2xl font-bold mb-4">Explore New Arrivals</h2>
        <p className="text-lg text-gray-600 mb-8">
          Discover the latest styles straight off the runway, freshly added to
          keep your wardrobe on the cutting edge of fashion
        </p>

        {/* scroll buttons */}
        <div className="absolute right-0 bottom-[30px] flex space-x-2 ">
          <button
            onClick={() => scroll("left")}
            disabled={!canscrollleft}
            className={`p-2 rounded border ${
              canscrollleft ? "bg-white" : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <FiChevronLeft className="text-2xl " />
          </button>
          <button
            onClick={() => scroll("right")}
            className={`p-2 rounded border ${
              canscrollright ? "bg-white" : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <FiChevronRight className="text-2xl " />
          </button>
        </div>
      </div>

      {/* scrollable content */}
      <div
        ref={scrollref}
        className="container mx-auto overflow-x-scroll flex space-x-6 relative"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onScroll={updatescrollbutton}
      >
        {/* Updated map logic to safely access image URL and provide fallback key */}
        {newArrivals.map((product, index) => (
          <div
            key={product._id || index} // Use index as fallback key
            className=" min-w-[100%] sm:min-w-[50%] lg:min-w-[30%] relative"
          >
            <img
              // FIX: Safely access the image URL. This also sets src to null if URL is missing, preventing broken image icons in certain cases.
              src={product.images?.[0]?.url || null} 
              alt={product.images?.[0]?.altText || product.name || "New Arrival"}
              className="w-full h-[500px] object-cover rounded-lg"
            />
            <h3 className="mt-2 font-semibold">{product.name}</h3>
            <p className="text-gray-600">${product.price}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default NewArrivals;