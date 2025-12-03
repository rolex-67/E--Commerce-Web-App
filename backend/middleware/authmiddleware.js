import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Middlewae to protect routes
// 🐛 FIX 1: Corrected typo in function arguments (res, next)
const protect = async (req, res, next) => {
  let token;

  // 🐛 FIX 2: Corrected property name 'startWith' to 'startsWith'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];

      // 🐛 FIX 3: Corrected variable name 'process,env.JWT_SECRET' to 'process.env.JWT_SECRET'
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 🐛 FIX 4: Attach the user to the request object (CRITICAL for profile route)
      req.user = await User.findById(decoded.user.id).select("-password"); //Exclude password

      next(); // Move to the next middleware/route handler
    } catch (error) {
      // 🐛 FIX 5: Handle verification failure
      console.error("JWT Verification failed:", error.message);
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  // Handle case where no token is found in the header
  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

//Midldeware to chekc if user is admin
const admin = (req, res, next) => {
  if (req.user && req.user.role == "admin") {
    next();
  } else {
    res.status(403).json({ message: "Not Authorized" });
  }
};

// Added export assuming standard module usage
export { protect, admin };
