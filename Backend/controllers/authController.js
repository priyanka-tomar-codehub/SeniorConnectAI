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
        new ApiResponse(
            400,
            "Please provide email and password."
        )
      );
     }
     const user = await User.findOne({ email });

     if (!user) {
     return res.status(404).json(
        new ApiResponse(
            404,
            "User not found."
        )
     );
}
    const isPasswordMatch = await bcrypt.compare(
    password,
    user.password
);

if (!isPasswordMatch) {
    return res.status(401).json(
        new ApiResponse(
            401,
            "Invalid credentials."
        )
    );
}

if (user.isBlocked) {
    return res.status(403).json(
        new ApiResponse(403, "Your account has been blocked.")
    );
}
const token = generateToken(user._id);

return res.status(200).json(
    new ApiResponse(
        200,
        "Login Successful",
        {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token
        }
    )
);
        // return res.status(200).json(
        //     new ApiResponse(
        //         200,
        //         "Login API Working",
        //         {
        //             email,
        //             password
        //         }
        //     )
        // );

    } catch (error) {

        return res.status(500).json({
            message: error.message
        });

    }
};
export const getProfile = async (req, res) => {

    return res.status(200).json(
        new ApiResponse(
            200,
            "Profile fetched successfully",
            req.user
        )
    );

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
            githubProfile
        } = req.body;

        const user = await User.findById(req.user._id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update basic profile details
        user.name = name || user.name;
        user.bio = bio ?? user.bio;
        user.skills = skills ?? user.skills;
        user.company = company ?? user.company;
        user.designation = designation ?? user.designation;
        

        // Update experience
        if (experience !== undefined) {
            const experienceValue = Number(experience);

            if (
                !Number.isFinite(experienceValue) ||
                experienceValue < 0 ||
                experienceValue > 60
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Experience must be between 0 and 60 years."
                });
            }

            user.experience = experienceValue;
        }

        user.linkedInProfile = linkedInProfile ?? user.linkedInProfile;
        user.githubProfile = githubProfile ?? user.githubProfile;

        const updatedUser = await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};