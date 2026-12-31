import User from "../models/User.js";
import ApiResponse from "../utils/ApiResponse.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import College from "../models/College.js";

export const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      collegeId,
      branch,
      currentYear,
      graduationYear,
      company,
      designation,
    } = req.body;

    if (!name || !email || !password || !role || !collegeId) {
      return res.status(400).json(
        new ApiResponse(400, "Please fill all required fields.")
      );
    }

    if (!["student", "alumni"].includes(role)) {
      return res.status(403).json(
        new ApiResponse(403, "Admin registration is not allowed.")
      );
    }

    const collegeData = await College.findOne({
      _id: collegeId,
      isActive: true,
    });

    if (!collegeData) {
      return res.status(400).json(
        new ApiResponse(400, "Invalid or inactive college.")
      );
    }

    if (role === "student") {
      if (!branch || !currentYear || !graduationYear) {
        return res.status(400).json(
          new ApiResponse(400, "Student details are required.")
        );
      }
    }

    if (role === "alumni") {
      if (!company || !designation) {
        return res.status(400).json(
          new ApiResponse(400, "Alumni details are required.")
        );
      }
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json(
        new ApiResponse(409, "User already exists.")
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      collegeId: collegeData._id,
      college: collegeData.name,
      branch,
      currentYear,
      graduationYear,
      company,
      designation,
      isEmailVerified: false,
    });

    return res.status(201).json(
      new ApiResponse(201, "User Registered Successfully", {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        collegeId: user.collegeId,
      })
    );

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json(
        new ApiResponse(400, "Please provide email and password.")
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json(
        new ApiResponse(401, "Invalid credentials.")
      );
    }

    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(401).json(
        new ApiResponse(401, "Invalid credentials.")
      );
    }

    if (user.isBlocked) {
      return res.status(403).json(
        new ApiResponse(403, "Your account has been blocked.")
      );
    }

    // Super Admin is not linked to a college.
    // All other roles must belong to an active college.
    if (user.role !== "superadmin") {
      if (!user.collegeId) {
        return res.status(403).json(
          new ApiResponse(403, "Your account is not linked to a college.")
        );
      }

      const college = await College.findOne({
        _id: user.collegeId,
        isActive: true,
      });

      if (!college) {
        return res.status(403).json(
          new ApiResponse(403, "Your college is inactive or unavailable.")
        );
      }
    }

    const token = generateToken(user._id);

    return res.status(200).json(
      new ApiResponse(200, "Login Successful", {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        collegeId: user.collegeId || null,
        token,
      })
    );

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};


export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("collegeId", "name code");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully.",
      data: user,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const updateProfile = async (req, res) => {
  try {
    const {
      name,
      bio,
      skills,
      company,
      designation,
      experience,
      linkedInProfile,
      githubProfile,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Basic profile validation
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name must be a valid non-empty string.",
        });
      }

      user.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        return res.status(400).json({
          success: false,
          message: "Bio must be a string.",
        });
      }

      user.bio = bio.trim();
    }

    // Skills validation
    if (skills !== undefined) {
      if (
        !Array.isArray(skills) ||
        skills.some(skill => typeof skill !== "string")
      ) {
        return res.status(400).json({
          success: false,
          message: "Skills must be an array of strings.",
        });
      }

      user.skills = skills.map(skill => skill.trim()).filter(Boolean);
    }

    // Alumni-specific fields
    if (user.role === "alumni") {
      if (company !== undefined) user.company = company;
      if (designation !== undefined) user.designation = designation;

      if (experience !== undefined) {
        const experienceValue = Number(experience);

        if (
          !Number.isFinite(experienceValue) ||
          experienceValue < 0 ||
          experienceValue > 60
        ) {
          return res.status(400).json({
            success: false,
            message: "Experience must be between 0 and 60 years.",
          });
        }

        user.experience = experienceValue;
      }
    }

    if (linkedInProfile !== undefined) {
      user.linkedInProfile = linkedInProfile;
    }

    if (githubProfile !== undefined) {
      user.githubProfile = githubProfile;
    }

    await user.save();

    const updatedUser = user.toObject();
    delete updatedUser.password;

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
