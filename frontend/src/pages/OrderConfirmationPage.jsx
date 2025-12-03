import React, { useEffect } from 'react'




const OrderConfirmationPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { checkoutId } = useSelector((state) => state.checkout);
  const [checkout, setCheckout] = React.useState(null);


  useEffect(() => {
    if(checkoutId && checkout._id){
      dispatch(clearCart());
    }
    else{
      navigate("/my-orders");

    } 
  }, [checkoutId, checkout, dispatch, navigate]);

  const calculateEstimatedDelivery = (createdAt) => {
    const orderDate = new Date(createdAt)
    orderDate.setDate(orderDate.getDate() + 10);
    return orderDate.toLocaleDateString()
  }




  return (
    <div className='max-w-4xl mx-auto p-6 bg-white'>
      <h1 className='text-4xl font-bold text-center text-emerald-700 mb-8'></h1>
      Thank You for Your Order!

      {checkout && (
        <div className="p-6 rounded-lg border">
          <div className='flex justify-between mb-20'>
            {/* Order I and Date */}
            <div>
              <h2 className='text-xl font-semibold'>
                Order Id:{checkout._id}
              </h2>
              <p className='text-gray-500'>
                Order Date: {new Date(checkout.createdAt).toLocaleDateString()}
              </p>
            </div>

            {/* Estimated Deleivery */}
            <div>
              <p className='text-emerald-700 text-sm'>
                Estimated Delivery:{calculateEstimatedDelivery(checkout.createdAt)}
              </p>
            </div>
          </div>


          {/* Order Items */}
          <div className="mb-20 ">
            {checkout.checkoutItems.map((item)=>(
              <div className="flex items-center mb-4">
                <img src={item.image} alt={item.name}  className='w-16 h-16 object-cover rounded-md mr-4'/>
                <div>
                  <h4 className='text-md font-semibold '>{item.name}</h4>
                  <p className='text-sm text-gray-500'>
                    {item.color} | {item.size}
                  </p>
                  <div className='ml-auto text-right '>
                    <p className='text-md '>${item.price}</p>
                    <p className='text-sm text-gray-500'>Qty: {item.quantity}</p>

                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Adn Delivery */}
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h4 className='text-lg font-semibold mb-2'>Payment</h4>
              <p className='text-gray-600'>PayPal</p>
            </div>
            {/* Delivery Info */}
            <div>
              <h4 className='text-lg font-semibold mb-2'>Delivery</h4>
              <p className='text-gray-600'>{checkout.shippingAddress.address}</p>
              <p className='text-gray-600 '>{checkout.shippingAddress.city},{" "}{checkout.shippingAddress.country}</p>
            </div>
          </div>


        </div>
      )}




    </div>
  )
}

export default OrderConfirmationPage
