import express from "express";
import checkout from "../models/checkout.js";
import Order from "../models/Order.js";
import cart from "../models/cart.js";
import { protect } from "../middleware/authmiddleware.js";
const router = express.Router();

// POST api/checkout
//Create a new checkout session

router.post("/", protect, async (req, res) => {
    // 🐛 FIX 1: Destructure 'shipping' to match the schema's field name
    const { checkoutItems, shipping, paymentMethod, totalPrice } =
        req.body; 
        
    // (Existing checkoutItems validation...)

    if (!checkoutItems || checkoutItems.length === 0) {
        return res.status(400).json({ message: "No items in checkout" });
    }
    
    try {
        // Create a new checkout session
        const newCheckout = await checkout.create({
            user: req.user._id,
            checkoutItems: checkoutItems,
            
            // 🐛 FIX 2: Pass the local 'shipping' variable to the schema's 'shipping' field
            shipping: shipping, 
            
            paymentMethod,
            totalPrice,
            paymentStatus: "Pending",
            isPaid: false,
        });
        
        console.log(`Checkout created for user: ${req.user._id}`);
        res.status(201).json(newCheckout);
    } catch (error) {
        // Logging the full validation error structure
        console.log("Error Creating checkout session:", error); 
        res.status(500).json({ message: error.message });
    }
}); 
router.put("/:id/pay", protect, async (req, res) => {
  const { paymentStatus, paymentDetails } = req.body;
  try {
    const checkoutSession = await checkout.findById(req.params.id);
    if (!checkoutSession) {
      return res.status(404).json({ message: "Checkout session not found" });
    }
    if (paymentStatus === "paid") {
      checkoutSession.isPaid = true;
      checkoutSession.paymentStatus = paymentStatus;
      checkoutSession.paymentDetails = paymentDetails;
      checkoutSession.paidAt = Date.now();
      await checkoutSession.save();
      return res
        .status(200)
        .json({ message: "Payment status updated", checkout: checkoutSession });
    } else {
      return res.status(400).json({ message: "Invalid Payment status" });
    }
  } catch (error) {
    console.log("Error updating payment status:", error);
    res.status(500).json({ message: error.message });
  }
});

//POST api/checkout/:id/finalize
//finalize checkout and convert to an order after payment confirmation
router.post("/:id/finalize", protect, async (req, res) => {
  try {
    const checkoutSession = await checkout.findById(req.params.id);
    if (!checkoutSession) {
      return res.status(404).json({ message: "Checkout not found" });
    }
    if (typeof checkoutSession.isFinalized === "undefined") {
      checkoutSession.isFinalized = false;
    }
    if (checkoutSession.isPaid && !checkoutSession.isFinalized) {
      const order = await Order.create({
        user: checkoutSession.user,
        shippingAddress: checkoutSession.shippingAddress,
        orderItems: checkoutSession.checkoutItems,
        paymentMethod: checkoutSession.paymentMethod,
        totalPrice: checkoutSession.totalPrice,
        isPaid: true,
        paidAt: checkoutSession.paidAt,
        isDelivered: false, // Added missing required property
        paymentStatus: "paid",
        paymentDetails: checkoutSession.paymentDetails,
      });
      checkoutSession.isFinalized = true;
      checkoutSession.finalizedAt = Date.now();
      await checkoutSession.save();
      await Cart.findOneAndDelete({user: checkoutSession.user});
      return res.status(201).json({ message: "Order finalized", order });
    } else if (!checkoutSession.isPaid) {
      return res.status(400).json({ message: "Checkout not paid" });
    } else {
      return res.status(400).json({ message: "Checkout already finalized" });
    }
  } catch (error) {
    console.log("Error finalizing checkout:", error);
    res.status(500).json({ message: error.message });
  }
});
export default router;
