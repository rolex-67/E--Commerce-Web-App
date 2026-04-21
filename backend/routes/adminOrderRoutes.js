// FIX: Converted from CommonJS to ESM — project uses "type":"module" in package.json
import express from 'express';
import Order from '../models/Order.js';
import { admin, protect } from '../middleware/authmiddleware.js';

const router = express.Router();

// GET /api/admin/orders
// GET all orders (admin only)
router.get('/', protect, admin, async (_req, res) => {  
    try {
        const orders = await Order.find({}).populate('user', 'id name email');
        res.json(orders);
    } catch (error) { 
        res.status(500).json({ message: error.message });
    }
});

// PUT /api/admin/orders/:id
// Update order status (admin only)
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name');
        if (order) {
            order.status = req.body.status || order.status;
            order.isDelivered =
                 req.body.status === "Delivered" ? true : order.isDelivered;
            order.deliveredAt = req.body.status === "Delivered" ? Date.now() : order.deliveredAt;
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: "Order not found" });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }   
});

// DELETE /api/admin/orders/:id
// Delete an order (admin only)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            await order.deleteOne();
            res.json({ message: "Order removed" }); 
        } else {
            res.status(404).json({ message: "Order not found" });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

// FIX: ESM default export replaces module.exports
export default router;