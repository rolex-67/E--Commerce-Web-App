// FIX: Converted from CommonJS to ESM — project uses "type":"module" in package.json
import express from 'express';
import Product from '../models/product.js';
import { admin, protect } from '../middleware/authmiddleware.js';

const router = express.Router();

// GET /api/admin/products
// GET all products (admin only)
router.get('/', protect, admin, async (_req, res) => {
    try { 
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

// FIX: ESM default export replaces module.exports
export default router;