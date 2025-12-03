import React, { useEffect } from 'react' // FIX: Replaced 'use' with 'useEffect'
import Hero from '../components/Layout/Hero'
import GenderCollectionSection from '../components/Products/GenderCollectionSection'
import NewArrivals from '../components/Products/NewArrivals'
import ProductsDetails from '../components/Products/ProductsDetails'
import ProductsGrid from '../components/Products/ProductsGrid'
import FeaturedCollections from '../components/Products/FeaturedCollections'
import FeaturesSection from '../components/Products/FeaturesSection'
import {useDispatch,useSelector} from "react-redux"
// FIX: Import the necessary thunk for fetching products
import { fetchProductsByCollection } from '../../redux/slice/productsSlice'


const Home = () => {
  // Placeholder products for ProductsGrid (used for the last section)
  const placeholderProducts = useSelector((state) => state.products.products);
  const dispatch = useDispatch();
  const {products,loading,error}=useSelector((state)=>state.products)
  const [bestSellerProduct,setBestSellerProducts]=React.useState(null)
  
  useEffect(()=>{
    // Fetch products for a specific collection (Top Wears For Women)
    dispatch(fetchProductsByCollection({
        gender: "Women", // Corrected variable assignment syntax
        category: "Top Wear", // Changed from "Bottom wear" to match the heading text
        limit: 8,
    }))
  }, [dispatch]) // FIX: Added dispatch to dependency array
  
  // Fetch best seller product
  const fetchBestSeller = React.useCallback(async () => { // FIX: Wrapped in useCallback to prevent infinite loop/warnings
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/products/best-seller`);
      const data = await response.json();
      setBestSellerProducts(data);
    } catch (error) {
      console.error("Error fetching best seller product:", error);
    }

  }, []); // Empty dependency array for fetchBestSeller

  // FIX: Created a separate useEffect for the async fetch function
  useEffect(() => {
    fetchBestSeller();
  }, [fetchBestSeller]); // Dependency on the memoized fetchBestSeller function

  return (
    <div>
      <Hero/>
      <GenderCollectionSection/>
      <NewArrivals/>

      {/* Best Seller */}
      <h2 className='text-3xl text-center font-bold mb-4'>Best Seller</h2>
      {bestSellerProduct ? (
        <ProductsDetails productId={bestSellerProduct._id} />
      ) : (
        <p className="text-center">Loading best seller product ...</p>
      )}
      

      <div className="container mx-auto">
        <h2 className="text-3xl text-center font-bold mb-4">
          Top Wears For Women
        </h2>
        {/* FIX: Use Redux products state for the grid */}
        <ProductsGrid products={products} loading={loading} error={error} /> 
      </div>
      <FeaturedCollections/>
      <FeaturesSection/>
    </div>
  )
}

export default Home