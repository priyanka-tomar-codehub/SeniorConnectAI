
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import College from "../models/College.js";

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked.",
      });
    }

    // Super Admin does not belong to any college.
    // Every other user must belong to an active college.
    if (user.role !== "superadmin") {
      if (!user.collegeId) {
        return res.status(403).json({
          success: false,
          message: "Your account is not linked to a college.",
        });
      }

      const college = await College.findOne({
        _id: user.collegeId,
        isActive: true,
      });

      if (!college) {
        return res.status(403).json({
          success: false,
          message: "Your college is inactive or unavailable.",
        });
      }
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// Legacy Admin middleware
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
  if (req.user?.role === "superadmin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Super Admin access required.",
  });
};

// College Admin
export const collegeAdminOnly = (req, res, next) => {
  if (req.user?.role === "collegeAdmin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "College Admin access required.",
  });
};

export default protect;
