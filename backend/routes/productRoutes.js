import express from "express";
import product from "../models/product.js";
import { protect, admin } from "../middleware/authmiddleware.js";

const ProductModel = product; // Assuming product is the default export

const router = express.Router();

//POST /api/products
//create new product
//access private/admin
router.post("/", protect, admin, async (req, res) => {
  try {
    // NOTE: Using 'countinStock' for consistency with schema
    const {
      name,
      description,
      price,
      discountPrice,
      countinStock, // This must match the schema exactly
      category,
      brand,
      sizes,
      colors,
      collections,
      material,
      gender,
      images, // Corrected to match model field 'images'
      isFeatured,
      isPublished,
      sku,
      dimensions,
      weights,
    } = req.body; // Example usage: create a new product

    const newProduct = await ProductModel.create({
      name,
      description,
      price,
      discountPrice,
      countinStock, // Correctly passed
      category,
      brand,
      sizes,
      colors,
      collections,
      material,
      gender,
      images, // Corrected field
      isFeatured,
      isPublished,
      sku,
      dimensions,
      weights,
      user: req.user._id,
    });

    const createdProduct = await newProduct.populate("user");
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", details: error.message });
  }
});

///PUT/ api/product/_id
// //Update an existing product by id
//access PRIVATE/admin
router.put("/:id", protect, admin, async (req, res) => {
  try {
    // NOTE: Using 'countinStock' for consistency with schema
    const {
      name,
      description,
      price,
      discountPrice,
      countinStock, // This must match the schema exactly
      category,
      brand,
      sizes,
      colors,
      collections,
      material,
      gender,
      images, // Corrected to match model field 'images'
      isFeatured,
      isPublished,
      sku,
      dimensions,
      weights,
    } = req.body; //FINd product by id

    const product = await ProductModel.findById(req.params.id);

    if (product) {
      // Update product fields
      product.name = name || product.name;
      product.description = description || product.description;
      product.price = price || product.price;
      product.discountPrice = discountPrice || product.discountPrice;
      product.countinStock = countinStock || product.countinStock; // Corrected field
      product.category = category || product.category;
      product.brand = brand || product.brand;
      product.sizes = sizes || product.sizes;
      product.colors = colors || product.colors;
      product.collections = collections || product.collections;
      product.material = material || product.material;
      product.gender = gender || product.gender;
      product.images = images || product.images; // Corrected field
      product.isFeatured = isFeatured || product.isFeatured;
      product.isPublished = isPublished || product.isPublished;
      product.sku = sku || product.sku;
      product.dimensions = dimensions || product.dimensions;
      product.weights = weights || product.weights;

      const updatedProduct = await product.save();
      res.status(200).json(updatedProduct);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", details: error.message });
  }
});

//DELETE api/products/:id
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    //Find the product by id
    const product = await ProductModel.findById(req.params.id);
    if (product) {
      //remove from databse
      await product.deleteOne();
      res.json({ message: "Product removed" });
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", details: error.message });
  }
});

// GET api/products
//get all products with optional query filters

router.get("/", async (req, res) => {
  try {
    // 🐛 FIX 1: Transformed destructuring to include necessary filter/sort fields from the image
    const {
      collection,
      size,
      color,
      gender,
      minPrice,
      maxPrice,
      sortBy,
      search,
      category,
      material,
      brand,
      limit,
    } = req.query;

    let query = {};
    if (collection && collection.toLowerCase() !== "all") {
      query.collections = collection;
    }
    if (category && category.toLowerCase() !== "all") {
      // FIX 3: Ensure category is correctly checked and matched to "Top Wear"
      query.category = category;
    } // Array filters (if values are comma-separated strings)
    if (material) {
      query.material = { $in: material.split(",") };
    }
    if (brand) {
      query.brand = { $in: brand.split(",") };
    }
    if (size) {
      // Used 'size' from new destructuring
      query.sizes = { $in: size.split(",") }; // <-- This is generally incorrect for indexed array fields
    }
    if (color) {
      // Used 'color' from new destructuring
      query.colors = { $in: color.split(",") };
    }
    if (gender) {
      // FIX 4: Ensure gender is correctly checked and matched to "Women"
      query.gender = gender;
    } // Search (Combines multiple fields for text search)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    } // Price Range Filter (using minPrice and maxPrice)
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    let sort = {};
    if (sortBy) {
      switch (sortBy) {
        case "priceAsc":
          sort = { price: 1 };
          break;
        case "priceDesc":
          sort = { price: -1 };
          break;
        case "popularity":
          sort = { numReviews: -1 };
          break;
        default:
          break;
      }
    }

    let products = await ProductModel.find(query)
      .sort(sort)
      .limit(Number(limit) || 12);
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", details: error.message });
  }
});

//GET api/prodcuts/best-seller
//Retrive the product with highest rating

router.get("/best-seller", async (req, res) => {
  try {
    // FIX 2: Ensure a best seller is correctly fetched
    const bestSeller = await ProductModel.findOne({}).sort({ rating: -1 });
    if (bestSeller) {
      res.json(bestSeller);
    } else {
      res.status(404).json({ message: "No best seller found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

//GET api/prodcuts/new-arrivals
//gET A SINGLE PRODCUT BY id
router.get("/new-arrivals", async (req, res) => {
  try {
    const newArrivals = await ProductModel.find()
      .sort({ createdAt: -1 })
      .limit(8);
    res.json(newArrivals);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

//GET api/products/:Id
//gET A SINGLE prodcut by id details
router.get("/:id", async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product Not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

//GET api/products/similar/:Id
//Des c retirrufve similar prodcuts based on current gende and categor
router.get("/similar/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const product = await ProductModel.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product Not found" });
    }
    const similarProducts = await ProductModel.find({
      _id: { $ne: id },
      gender: product.gender,
      category: product.category,
    }).limit(4);
    res.json(similarProducts);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

export default router;
