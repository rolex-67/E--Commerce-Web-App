import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import ProductsGrid from "./ProductsGrid";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductDetails, fetchSimilarProducts } from "../../../redux/slice/productsSlice";
import { addToCart, fetchCart } from "../../../redux/slice/cartSlice";

const ProductsDetails = ({ productId }) => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedProduct: product, loading, error, similarProducts } = useSelector((state) => state.products);
  const { user, guestID } = useSelector((state) => state.auth); // Ensure guestID matches your authSlice state name

  const [mainImage, setMainImage] = useState("");
  const [selectedSize, setselectedSize] = useState("");
  const [selectedColor, setselectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isButtonDisabled, setisButtonDisabled] = useState(false);

  const productFetchId = productId || id;

  useEffect(() => {
    if (productFetchId) {
      dispatch(fetchProductDetails(productFetchId));
    }
  }, [productFetchId, dispatch]);

  useEffect(() => {
    if (product && product.category) {
      dispatch(fetchSimilarProducts({
        productId: productFetchId,
        category: product.category
      }));
    }
  }, [product?.category, productFetchId, dispatch]);


  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      toast.error("Please select a size & color before adding to cart", {
        duration: 2000
      });
      return;
    }

    setisButtonDisabled(true);

    // Verify we have a valid identifier
    if (!user && !guestID) {
      toast.error("Session error. Please refresh the page.");
      setisButtonDisabled(false);
      return;
    }

    dispatch(addToCart({
      productId: productFetchId,
      quantity,
      size: selectedSize,
      color: selectedColor,
      guestId: guestID, // Explicit mapping: auth.guestID -> thunk.guestId
      userId: user?._id
    }))
      .unwrap() // unwrap() allows catching the error in the .catch block
      .then(() => {
        toast.success("Product added to cart!", {
          duration: 1000
        });
        // FIX: Only fetch if we have the same IDs we just added with
        dispatch(fetchCart({
          userId: user?._id,
          guestId: guestID
        }));
      })
      .catch((err) => {
        console.error("Add to cart failed", err);
        toast.error("Failed to add to cart.");
      })
      .finally(() => {
        setisButtonDisabled(false);
      });
  };

  const handlequantityChange = (action) => {
    if (action === "plus") {
      setQuantity((prev) => (prev + 1 < 99 ? prev + 1 : 99));
    }
    if (action == "minus") {
      setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
    }
  };

  useEffect(() => {
    if (product?.images?.length > 0) {
      setMainImage(product.images[0].url);
    }
  }, [product]);


  if (loading) {
    return <p className="text-center py-10">Loading product details...</p>
  }

  if (error) {
    return <p className="text-center py-10 text-red-500">Error loading product details: {error}</p>
  }

  if (!product) {
    return <p className="text-center py-10">No product found or still fetching...</p>;
  }


  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg">
        <div className="flex flex-col md:flex-row">
          <div className="md:w-1/2 flex">
            <div className="hidden md:flex flex-col space-y-4 mr-6 ">
              {product.images && product.images.map((image, index) => (
                <img
                  key={index}
                  src={image?.url || null}
                  alt={image.altText || `Thumbnail ${index}`}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border ${mainImage === image.url ? "border-black" : "border-gray-300"
                    }`}
                  onClick={() => setMainImage(image.url)}
                />
              ))}
            </div>

            <div className="w-full">
              <div className="mb-4">
                <img
                  src={mainImage || null}
                  alt={product.images[0]?.altText || "Main product"}
                  className="w-full object-cover rounded-l-2xl"
                />
              </div>
            </div>

            <div className="md:hidden flex overflow-x-scroll space-x-4 mb-4 mt-4">
              {product.images && product.images.map((image, index) => (
                <img
                  key={index}
                  src={image.url}
                  alt={image.altText || `Thumbnail ${index}`}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border ${mainImage === image.url ? "border-black" : "border-gray-300"
                    }`}
                  onClick={() => setMainImage(image.url)}
                />
              ))}
            </div>
          </div>

          <div className="md:w-1/2 md:pl-10 mt-6 md:mt-0">
            <h1 className=" text-2xl md:text-3xl font-semibold mb-2">
              {product.name}
            </h1>
            <p className="text-lg text-gray-600 mb-1 line-through">
              {product.originalPrice && `$${product.originalPrice}`}
            </p>
            <p className="text-xl text-gray-500 mb-2">${product.price}</p>
            <p className="text-gray-600 mb-4 ">{product.description}</p>

            <div className="mb-4 ">
              <p className=" text-gray-700 ">Color:</p>
              <div className="flex gap-2 mt-2">
                {product.colors && product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setselectedColor(color)}
                    className={`w-8 h-8 rounded-full border border-gray-300 ${selectedColor === color
                      ? "border-4  border-black"
                      : "border-gray-300"
                      }`}
                    style={{
                      backgroundColor: color.toLocaleLowerCase(),
                    }}
                  ></button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-gray-700 ">Size:</p>
              <div className="flex gap-2 mt-2">
                {product.sizes && product.sizes.map((size) => (
                  <button
                    onClick={() => setselectedSize(size)}
                    key={size}
                    className={`px-4 py-2 rounded border hover:bg-gray-100 ${selectedSize === size ? "bg-black text-white" : ""
                      }   `}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <p className="text-gray-700">Quantity:</p>
              <div className="flex items-center space-x-4 mt-2">
                <button
                  onClick={() => handlequantityChange("minus")}
                  className="px-2 py-1 bg-gray-200 rounded text-lg"
                >
                  -
                </button>
                <span className="text-lg">{quantity}</span>
                <button
                  onClick={() => handlequantityChange("plus")}
                  className="px-2 py-1 bg-gray-200 rounded text-lg"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isButtonDisabled}
              className={`bg-black text-white py-2 px-6 rounded w-full mb-4  ${isButtonDisabled
                ? "cursor-not-allowed opacity-50"
                : "hover:bg-gray-900"
                } `}
            >
              {isButtonDisabled ? "Adding>> " : " Add To Cart"}
            </button>
            <div className="mt-10 text-gray-700 ">
              <h3 className="text-xl font-bold mb-4">Characteristics</h3>
              <table className="w-full text-left text-sm text-gray-600 ">
                <tbody>
                  <tr>
                    <td className="py-1">Brand</td>
                    <td className="py-1 ">{product.brand}</td>
                  </tr>
                  <tr>
                    <td className="py-1">Material</td>
                    <td className="py-1 ">{product.material}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="mt-20 ">
          <h2 className="text-2xl text-center font-medium mb-4">
            You may also like
          </h2>
          <ProductsGrid products={similarProducts} loading={loading} error={error} />
        </div>
      </div>

    </div>
  );
};

export default ProductsDetails;