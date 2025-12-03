const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Product = require("./models/product").default;
const User = require("./models/User").default;
const cart = require("./models/cart").default;
const products = require("./data/products");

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
    await cart.deleteMany();
    console.log('Existing data cleared.');

    // Create a default admin User
    const createdUser = await User.create({
      name: "Admin User",
      // FIX: Corrected typo in admin email
      email: "admin@example.com", 
      password: "123456",
      role: "admin",
    });
    console.log('Admin user created.');

    // Assign default user Id to each product
    const userID = createdUser._id;
    const sampleProducts = products.map((prod) => {
      // Note: This relies on the fix made to the product model 
      // (imageS -> images) and the data structure in products.js
      return { ...prod, user: userID };
    });

    // Insert the product data into the database
    await Product.insertMany(sampleProducts);
    console.log('Product data seeded successfully');
    process.exit(0);

  } catch (error) {
    console.error('Error seeding the data:', error);
    process.exit(1);
  }
};

// Only call seedData if this script is executed directly
// If you use an external tool to manage seeding, you might want to adjust this.
seedData();