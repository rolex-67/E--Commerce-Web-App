import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductDetails } from '../../../redux/slice/productsSlice';
import { updateProduct } from '../../../redux/slice/adminProductSlice';
import axios from 'axios';

const EditProduct = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();
    
    // FIX 1: Accessing data from Redux state
    const { selectedProduct, loading, error } = useSelector((state) => state.products); 

    // FIX 2: Initialize state with required keys for controlled components
    const [productData, setProductData] = useState({
        name: "",
        description: "",
        price: 0,
        countInStock: 0,
        sku: "",
        category: "",
        brand: "",
        sizes: [],
        colors: [],
        collections: "",
        material: "",
        gender: "",
        images: [],
        // Assuming other fields like isPublished, rating, etc., are not required for this form
    });

    const [uploading, setUploading] = useState(false);
    
    // Fetch product details on load
    useEffect(() => {
        if(id){
            dispatch(fetchProductDetails(id));
        }
    }, [dispatch, id]);

    // Update local state when Redux data arrives
    useEffect(() => {
        if (selectedProduct && selectedProduct._id === id) {
            setProductData({
                 // Spread all fetched properties
                 ...selectedProduct,
                 // Ensure arrays exist
                 sizes: selectedProduct.sizes || [],
                 colors: selectedProduct.colors || [],
                 // FIX 3: Ensure countInStock is mapped correctly from possible mongoose key 'countinStock'
                 countInStock: selectedProduct.countInStock || selectedProduct.countinStock || 0,
            });
        }
    }, [selectedProduct, id]);



    const handleChange = (e) => {
        const { name, value, type } = e.target;

        const newValue = type === 'number' ? Number(value) : value;

        setProductData((prevDATA) => ({ ...prevDATA, [name]: newValue }));
    };

    const handleimageupload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file); // Append file buffer

        // FIX 4 (CRITICAL): Ensure Authorization header is included for upload route
        const token = localStorage.getItem('userToken');
        
        try {
            setUploading(true);
            const { data } = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/upload`, 
                formData, 
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': token ? `Bearer ${token}` : '', // Pass token
                    },
                }
            );
            
            // Assuming the backend returns { imageUrl: "..." }
            // FIX 5: Use data.imageUrl as returned by the upload route
            setProductData((prevData) => ({
                ...prevData,
                images: [...prevData.images, { url: data.imageUrl, altText: file.name }], 
            }));
            setUploading(false);

        }
        catch(error){
            console.error("Error uploading image:", error.response?.data || error.message);
            // Handle error toast notification here
            setUploading(false);     
        }

    };

    // Helper for size/color map function 
    const mapCommaSeparatedString = (value) => {
        return value.split(",").map(item => item.trim()).filter(item => item !== '');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Dispatch updateProduct, passing the ID and the data payload
        dispatch(updateProduct({ productId: id, updatedData: productData })).unwrap();
        navigate("/admin/products");
    };
    
    // Fallback: If product data isn't loaded yet, show loading/error status from Redux
    if(loading){    
        return <div className='text-center py-10'>Loading product details...</div>;
    }
    if(error){  
        return <div className='text-center py-10 text-red-500'>Error: {error}</div>;
    }
    
    // Ensure productData has non-initial data derived from Redux
    if (!productData.name) {
        return <div className='text-center py-10'>Product not found or still fetching...</div>;
    }


    return (
        <div className='max-w-5xl mx-auto p-6 shadow-md rounded-md'>
            <h2 className='text-3xl font-bold mb-6'>Edit Product (ID: {id})</h2>
            <form onSubmit={handleSubmit}>
                {/* Name */}
                <div className='mb-6'>
                    <label htmlFor="name" className='block font-semibold mb-2 '>Product Name</label>
                    <input type="text" id="name" name='name' value={productData.name || ''} onChange={handleChange} className='w-full border border-gray-300 rounded-md p-2' required />
                </div>

                {/* Description */}
                <div className='mb-6'>
                    <label htmlFor="description" className='block font-semibold mb-2 '>Description</label>
                    <textarea
                        id="description"
                        name="description"
                        value={productData.description || ''}
                        onChange={handleChange}
                        className='w-full border border-gray-300 rounded-md p-2'
                        rows={4}
                        required>
                    </textarea>
                </div>


                {/* Price */}
                <div className='mb-6'>
                    <label htmlFor="price" className='block font-semibold mb-2'>Price</label>
                    <input
                        type="number"
                        id="price"
                        name='price'
                        value={productData.price || 0}
                        onChange={handleChange}
                        className='w-full border border-gray-300 rounded-md p-2'
                        required
                    />
                </div>


                {/* Count In Stock */}
                <div className='mb-6'>
                    <label htmlFor="countInStock" className='block font-semibold mb-2'>Count in Stock</label>
                    <input
                        type="number"
                        id="countInStock"
                        name='countInStock'
                        value={productData.countInStock || 0} 
                        onChange={handleChange}
                        className='w-full border border-gray-300 rounded-md p-2'
                        required
                    />
                </div>

                {/* SKU */}
                <div className='mb-6'>
                    <label htmlFor="sku" className='block font-semibold mb-2'>SKU</label>
                    <input
                        type="text"
                        id="sku"
                        name='sku'
                        value={productData.sku || ''}
                        onChange={handleChange}
                        className='w-full border border-gray-300 rounded-md p-2'
                        required
                    />
                </div>

                {/* Size */}
                <div className='mb-6'>
                    <label htmlFor="sizes" className='block font-semibold mb-2'>Size (comma-separated)</label>
                    <input
                        type="text"
                        id="sizes"
                        name='sizes'
                        value={Array.isArray(productData.sizes) ? productData.sizes.join(", ") : productData.sizes || ''}
                        onChange={(e) => setProductData({ ...productData, sizes: mapCommaSeparatedString(e.target.value) })}
                        className='w-full border border-gray-300 rounded-md p-2'
                        required
                    />
                </div>


                {/* Colors */}
                <div className='mb-6'>
                    <label htmlFor="colors" className='block font-semibold mb-2'>Colors (comma-separated)</label>
                    <input
                        type="text"
                        id="colors"
                        name='colors'
                        value={Array.isArray(productData.colors) ? productData.colors.join(", ") : productData.colors || ''}
                        onChange={(e) => setProductData({ ...productData, colors: mapCommaSeparatedString(e.target.value) })}
                        className='w-full border border-gray-300 rounded-md p-2'
                        required
                    />
                </div>

                {/* Image Upload */}
                <div className="mb-6 ">
                    <label htmlFor="image-upload" className='block font-semibold mb-2'>Upload Image</label>
                    <input
                        type="file"
                        id="image-upload"
                        onChange={handleimageupload}
                        accept="image/*"
                        multiple
                        disabled={uploading}
                    />
                    {uploading && <div className='mt-2 text-blue-500'>Uploading...</div>}
                    
                    <div className="flex gap-4 mt-4 flex-wrap">
                        {productData.images && productData.images.map((image, index) => (
                            <div key={index} className="w-20 h-20 border rounded-md overflow-hidden">
                                <img src={image.url} alt={image.altText || "Product Image"} className="w-full h-full object-cover"/>
                            </div>
                        ))}
                    </div>
                </div>


                <button type="submit" disabled={loading || uploading} className='bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition disabled:bg-gray-400'>Save Changes</button>
            </form>
        </div>
    );
};

export default EditProduct;