// FIX 1: Converted entire file from CommonJS (require/module.exports) to ESM (import/export default).
// The backend's package.json has "type":"module", so require() causes a ReferenceError on startup.
import express from 'express';
import Order from '../models/Order.js';
import { protect } from '../middleware/authmiddleware.js';

const router = express.Router();

// GET /api/orders/my-orders
// GET logged in user's orders
router.get('/my-orders', protect, async (req, res) => {
    try {
        // Fetch orders for the authenticated user, newest first
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

// GET /api/orders/:id
// GET order by ID
router.get('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        res.json(order);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

// FIX 1 (continued): Use ESM default export instead of module.exports
export default router;