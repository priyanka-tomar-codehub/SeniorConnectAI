import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};

// Existing Admin

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Admin only.",
  });
};

// Super Admin

export const superAdminOnly = (req, res, next) => {
  if (req.user && req.user.role === "superadmin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Super Admin access required.",
  });
};

// College Admin

export const collegeAdminOnly = (req, res, next) => {
  if (req.user && req.user.role === "collegeAdmin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "College Admin access required.",
  });
};

export default protect;