import express from "express";
// 🐛 FIX 1: Correctly import the Subscriber model (default export from ES module)
import Subscriber from "../models/subscribe.js";
import { protect } from "../middleware/authmiddleware.js";

const router = express.Router();

// POST /subscribe
router.post('/', protect, async(req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }
    
    try {
        // 🐛 FIX 2: Use the correctly imported model 'Subscriber' (uppercase convention)
        let subscriber = await Subscriber.findOne({ email }); 
        
        if (subscriber) {
            return res.status(400).json({ message: "Email is already subscribed" });
        }
        
        // 🐛 FIX 3: Use the correct model to instantiate and save
        subscriber = new Subscriber({ email });
        await subscriber.save();
        
        // Success response
        res.status(201).json({ message: "Subscribed successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server Error",
            details: error.message || "Unknown validation error",
        });
    }
});

export default router;