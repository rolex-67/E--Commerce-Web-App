import React from 'react'
import { Link } from 'react-router-dom';


const ProductsGrid = ({ products,loading,error }) => {
  if(loading){
    return <p>Loading products...</p>
  }
  if(error){
    return <p>Error loading products: {error}</p>
  }
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
      {products.map((product, index) => (
        <Link 
          key={product._id || index} 
          to={`/Products/${product._id}`}
          className='block'
        >
          <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
            <div className="w-full h-96 mb-4 overflow-hidden rounded-lg"> 
              <img 
                src={product.images?.[0]?.url} 
                alt={product.images?.[0]?.altText || product.name}
                className='w-full h-full object-cover rounded-lg'
              />
            </div>
            <h3 className="text-sm font-semibold mb-2">{product.name}</h3>
            {product.price && <p className="text-gray-500">₹{product.price}</p>}
          </div>
        </Link>
      ))}
    </div>
  )
}

export default ProductsGrid;

