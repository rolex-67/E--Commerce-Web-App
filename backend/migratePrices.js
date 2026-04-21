import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";
import connectDB from "./config/db.js";

dotenv.config();

const migratePrices = async () => {
    try {
        await connectDB();
        
        const products = await Product.find({});
        console.log(`Found ${products.length} products to update...`);
        
        for (const product of products) {
            // Multiply prices by 83 to convert from USD to INR roughly
            // and round to nearest whole number
            if (product.price) {
                product.price = Math.round(product.price * 83);
            }
            if (product.originalPrice) {
                product.originalPrice = Math.round(product.originalPrice * 83);
            }
            await product.save();
        }
        
        console.log("Prices successfully migrated to Indian Rupees!");
        process.exit();
    } catch (error) {
        console.error("Migration failed:", error);
        process.exit(1);
    }
};

migratePrices();
