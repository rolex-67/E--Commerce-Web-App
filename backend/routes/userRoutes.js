// backend/routes/userRoutes.js
import express from 'express';
import User from '../models/User.js';
import jwt from "jsonwebtoken";
import { protect } from '../middleware/authmiddleware.js';



const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    user = new User({ name, email, password });
    await user.save();

    const payload = { user: { id: user._id, role: user.role } };

    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "5h" }, (err, token) => {
      if (err) return res.status(500).json({ message: "Token generation failed" });

      res.json({
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || "Server error" });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) {
             return res.status(400).json({ message: "User not registered" }); // Changed message for clarity
        }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) { 
            return res.status(400).json({ message: "Invalid credentials" }); 
        }
    // --- JWT Signing and Successful Response Logic Here ---
    const payload = { user: { id: user._id, role: user.role } };

    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
      if (err) return res.status(500).json({ message: "Token generation failed" });

      res.json({
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || "Server error" });
  }
});


///Get /api/users/profile
//Proteced route (get logged in users prfofile)

router.get('/profile', protect, async (req, res) => {
    // This is correct, as the middleware attaches the user object to req.user
    res.json(req.user) 
});





export default router;
