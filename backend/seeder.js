import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/product.js";
import User from "./models/User.js";
import products from "./data/products.js";

dotenv.config();

// Ensure DB connection is established before seeding
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected for Seeding"))
  .catch(err => {
    console.error(`DB Connection Error: ${err.message}`);
    process.exit(1);
  });

const seedData = async () => {
  try {
    console.log('Starting data seeding...');
    
    // Clear existing data
    await Product.deleteMany();
    await User.deleteMany();
    console.log('Existing data cleared.');

    // Create a default admin User
    const createdUser = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "123456",
      role: "admin",
    });
    console.log('Admin user created.');

    // Assign default user Id to each product
    const userID = createdUser._id;
    const sampleProducts = products.map((prod) => {
      return { ...prod, user: userID };
    });

    // Insert the product data into the database
    await Product.insertMany(sampleProducts);
    console.log(`✅ ${sampleProducts.length} products seeded successfully`);
    process.exit(0);

  } catch (error) {
    console.error('Error seeding the data:', error);
    process.exit(1);
  }
};

seedData();