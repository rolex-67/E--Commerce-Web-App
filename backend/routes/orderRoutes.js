const express = require('express');
const { default: Order } = require('../models/Order');
const { protect } = require('../middleware/authmiddleware');

const router=express.Router()

//GET /api/orders/my-orders
//GET logged in users orders

router.get('/my-orders', protect, async (req, res) => {
    try{
        //autheenticated users
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    }
    catch(error){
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
module.exports=router