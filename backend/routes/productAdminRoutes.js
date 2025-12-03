const express = require('express');
const { default: product } = require('../models/product');
const { admin, protect } = require('../middleware/authmiddleware');

const router=express.Router()
// FIX: Correctly access the Mongoose model from the default export
const ProductModel = product; 

//ROUTE GET/api/admin/products
//GET all products (admin only)
router.get('/', protect, admin, async (_req, res) => {
    try { 
        // FIX: Use the correctly defined ProductModel
        const products = await ProductModel.find({}); 
        res.json(products);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});


module.exports=router;