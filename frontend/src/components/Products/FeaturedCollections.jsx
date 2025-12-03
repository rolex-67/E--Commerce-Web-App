import React from "react";
import { Link } from "react-router-dom";
import featured from "/src/assets/featured.webp";


const FeaturedCollections = () => {
  return (
    <section className="py-16 px-4 lg:px-0">
      <div className="container mx-auto flex flex-col-reverse lg:flex-row items-center bg-green-50 rounded-3xl">
        {/* left content */}
        {/* 🐛 FIX 1: Corrected typo 'lg:w-0 5' to 'lg:w-1/2' or a specific percentage like 'lg:w-5/12' */}
        <div className="lg:w-1/2 p-16 text-center lg:text-left"> 
          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            Comfort and Style
          </h2>
          <h2 className="text-4xl lg:text-6xl font-bold mb-6"> {/* Increased lg:text-5xl to lg:text-6xl for prominence */}
            Apparel Made for your everyday life
          </h2>
          {/* 🐛 FIX 2: Corrected typo 'textgra600' to 'text-gray-600' */}
          <p className="text-lg text-gray-600 mb-8"> {/* Increased bottom margin for spacing */}
            Discover high-quality, stylish apparel designed for your everyday
            life. Our collection combines comfort and fashion, ensuring you look
            and feel great no matter the occasion.
          </p>
          <Link
            to="/collections/all"
            className="bg-black text-white px-8 py-3 rounded-lg text-lg hover:bg-gray-800 transition duration-300 inline-block" // Added inline-block to make button styles work
          >
            
            Shop The Collection
          </Link>
        </div>

        <div className="lg:w-1/2 min-h-60">
            <img src={featured} alt="Featured Collection"  className="w-full h-full object-cover lg:rounded-tr-3xl lg:rounded-br-3xl"
            />
        </div>
      </div>
    </section>
  );
};

export default FeaturedCollections;