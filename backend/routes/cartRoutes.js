import express from "express";
import Cart from "../models/cart.js";
import Product from "../models/product.js";
import { protect } from "../middleware/authmiddleware.js";

const router = express.Router();

// Helper to get a cart by userId or guestId
const getCart = async (userId, guestId) => {
  if (userId) {
    // FIX: Assuming the model uses 'user' key for the reference
    return await Cart.findOne({ user: userId });
  } else if (guestId) {
    return await Cart.findOne({ guestId });
  }
  return null;
};

// POST api/cart
// Add a product to the cart for a guest or logged in user (Uses base path /)
router.post("/", async (req, res) => {
  const { productID, quantity, size, color, guestId, userId } = req.body;

  try {
    // FIX (CRITICAL): Ensure productID is present and valid before proceeding
    if (!productID) {
      return res
        .status(400)
        .json({ message: "Product ID is required to add to cart." });
    }

    const product = await Product.findById(productID);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let cart = await getCart(userId, guestId);

    const imageUrl =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images[0].url
        : "";

    if (cart) {
      if (!cart.products) cart.products = [];
      const productIndex = cart.products.findIndex(
        (p) =>
          p.productID.toString() === productID.toString() &&
          p.size === size &&
          p.color === color
      );

      if (productIndex > -1) {
        cart.products[productIndex].quantity += Number(quantity);
      } else {
        cart.products.push({
          productID: productID,
          name: product.name,
          image: imageUrl,
          price: product.price,
          size,
          color,
          quantity: Number(quantity),
        });
      }
      cart.totalPrice = cart.products.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );
      await cart.save(); // FIX: Send 200 status when successfully updating an existing cart
      return res.status(200).json(cart);
    } else {
      const cartIdForNewCart = userId
        ? undefined
        : guestId || "guest_" + new Date().getTime();

      const newCart = await Cart.create({
        user: userId || undefined,
        guestId: cartIdForNewCart,
        products: [
          {
            productID: productID,
            name: product.name,
            image: imageUrl,
            price: product.price,
            size,
            color,
            quantity: Number(quantity),
          },
        ],
        totalPrice: product.price * Number(quantity),
      }); // FIX: Send 201 status when successfully creating a new cart

      return res.status(201).json(newCart);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
      details: error.message || "Unknown validation error",
    });
  }
});

// PUT api/cart/:productID (Update product quantity, using productID in path)
router.put("/:productID", async (req, res) => {
  const { productID } = req.params;
  const { quantity, size, color, guestId, userId } = req.body;

  try {
    let cart = await getCart(userId, guestId);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const productIndex = cart.products.findIndex(
      (p) =>
        p.productID.toString() === productID.toString() &&
        p.size === size &&
        p.color === color
    );
    if (productIndex > -1) {
      if (quantity > 0) {
        cart.products[productIndex].quantity = quantity;
      } else {
        cart.products.splice(productIndex, 1);
      }

      cart.totalPrice = cart.products.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );
      await cart.save();
      return res.status(200).json(cart);
    } else {
      return res.status(404).json({ message: "Product not found in cart" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
      details: error.message || "Unknown validation error",
    });
  }
});

// DELETE api/cart/:productID (Remove product, using productID in path)
router.delete("/:productID", async (req, res) => {
  // FIX: Get productID from params
  const { productID } = req.params;
  const { size, color, guestId, userId } = req.body;
  try {
    let cart = await getCart(userId, guestId);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const productIndex = cart.products.findIndex(
      (p) =>
        p.productID.toString() === productID.toString() &&
        p.size === size &&
        p.color === color
    );
    if (productIndex > -1) {
      cart.products.splice(productIndex, 1);
      cart.totalPrice = cart.products.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );
      await cart.save();
      return res.status(200).json(cart);
    } else {
      return res.status(404).json({ message: "Product not found in cart" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
      details: error.message || "Unknown validation error",
    });
  }
});

//GET api/cart
//Get logged in user cart

router.get("/", async (req, res) => {
  const { userId, guestId } = req.query;

  try {
    const cart = await getCart(userId, guestId);

    if (cart) {
      res.json(cart);
    } else {
      // FIX (CRITICAL): Return 200 OK status with an empty cart object
      // when no cart is found. This prevents the frontend Redux thunk
      // from entering the 'rejected' state unnecessarily.
      res.status(200).json({ products: [], totalPrice: 0 });
    }
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",

      details: error.message || "Unknown validation error",
    });
  }
});

//POST api/cart/merge
//Merge guest cart into user

router.post("/merge", protect, async (req, res) => {
  const userId = req.user._id;

  const { guestId } = req.body;

  try {
    const guestCart = await Cart.findOne({ guestId });

    const userCart = await Cart.findOne({ user: userId });

    if (!guestCart || !guestCart.products || guestCart.products.length === 0) {
      if (userCart) {
        return res.status(200).json(userCart);
      }

      return res.status(200).json({ products: [], totalPrice: 0 }); // FIX: Return 200 empty cart
    }

    if (userCart) {
      // Merge guest cart into user cart

      guestCart.products.forEach((guestItem) => {
        const productIndex = userCart.products.findIndex(
          (item) =>
            item.productID.toString() === guestItem.productID.toString() &&
            item.size === guestItem.size &&
            item.color === guestItem.color
        );

        if (productIndex > -1) {
          userCart.products[productIndex].quantity += guestItem.quantity;
        } else {
          userCart.products.push(guestItem);
        }
      });

      userCart.totalPrice = userCart.products.reduce(
        (acc, item) => acc + item.price * item.quantity,

        0
      );

      await userCart.save();

      try {
        await Cart.findOneAndDelete({ guestId });
      } catch (error) {
        console.error("Error deleting guest cart", error);
      }

      res.status(200).json(userCart);
    } else {
      // If user cart does not exist, assign guest cart to user

      guestCart.user = userId;

      guestCart.guestId = undefined;

      await guestCart.save();

      return res.status(200).json(guestCart);
    }
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",

      details: error.message || "Unknown validation error",
    });
  }
});

export default router;
