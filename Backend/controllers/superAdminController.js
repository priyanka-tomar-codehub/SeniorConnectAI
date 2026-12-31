
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import College from "../models/College.js";
import CollegeRequest from "../models/CollegeRequest.js";
import User from "../models/User.js";

// Dashboard
export const getSuperAdminDashboard = async (req, res) => {
    try {
        const [
            totalColleges,
            activeColleges,
            inactiveColleges,
            totalStudents,
            totalAlumni,
            totalCollegeAdmins,
            pendingRequests
        ] = await Promise.all([
            College.countDocuments(),
            College.countDocuments({ isActive: true }),
            College.countDocuments({ isActive: false }),
            User.countDocuments({ role: "student" }),
            User.countDocuments({ role: "alumni" }),
            User.countDocuments({ role: "collegeAdmin" }),
            CollegeRequest.countDocuments({ status: "pending" })
        ]);

        return res.status(200).json({
            success: true,
            data: {
                totalColleges,
                activeColleges,
                inactiveColleges,
                totalStudents,
                totalAlumni,
                totalCollegeAdmins,
                pendingRequests
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all colleges
export const getAllColleges = async (req, res) => {
    try {
        const colleges = await College.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: colleges
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Create college manually
export const createCollege = async (req, res) => {
    try {
        const { name, code, emailDomains } = req.body;

        if (!name?.trim() || !code?.trim()) {
            return res.status(400).json({
                success: false,
                message: "College name and code are required"
            });
        }

        const normalizedCode = code.trim().toUpperCase();

        const college = await College.create({
            name: name.trim(),
            code: normalizedCode,
            emailDomains: Array.isArray(emailDomains)
                ? emailDomains.map(d => d.trim().toLowerCase())
                : []
        });

        return res.status(201).json({
            success: true,
            message: "College created successfully",
            data: college
        });
    } catch (error) {
        return res.status(error.code === 11000 ? 409 : 500).json({
            success: false,
            message: error.code === 11000
                ? "College code already exists"
                : error.message
        });
    }
};

// Update college
export const updateCollege = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, code, emailDomains } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid college ID"
            });
        }

        const college = await College.findById(id);

        if (!college) {
            return res.status(404).json({
                success: false,
                message: "College not found"
            });
        }

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid college name"
                });
            }
            college.name = name.trim();
        }

        if (code !== undefined) {
            if (typeof code !== "string" || !code.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid college code"
                });
            }
            college.code = code.trim().toUpperCase();
        }

        if (emailDomains !== undefined) {
            if (!Array.isArray(emailDomains) ||
                emailDomains.some(d => typeof d !== "string" || !d.trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid email domains"
                });
            }
            college.emailDomains = emailDomains.map(d => d.trim().toLowerCase());
        }

        await college.save();

        await User.updateMany(
            { collegeId: college._id },
            { $set: { college: college.name } }
        );

        return res.status(200).json({
            success: true,
            message: "College updated successfully",
            data: college
        });
    } catch (error) {
        return res.status(error.code === 11000 ? 409 : 500).json({
            success: false,
            message: error.code === 11000
                ? "College code already exists"
                : error.message
        });
    }
};

// Activate / deactivate college
export const toggleCollegeStatus = async (req, res) => {
    try {
        const college = await College.findById(req.params.id);

        if (!college) {
            return res.status(404).json({
                success: false,
                message: "College not found"
            });
        }

        college.isActive = !college.isActive;
        await college.save();

        return res.status(200).json({
            success: true,
            message: college.isActive
                ? "College activated successfully"
                : "College deactivated successfully",
            data: college
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get college registration requests
export const getCollegeRequests = async (req, res) => {
    try {
        const requests = await CollegeRequest.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: requests
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Approve college request and create College Admin
export const approveCollegeRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminPassword } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID"
            });
        }

        if (typeof adminPassword !== "string" || adminPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Admin password must be at least 8 characters"
            });
        }

        const request = await CollegeRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Pending request not found"
            });
        }

        const existingCollege = await College.findOne({
            code: request.collegeCode
        });

        if (existingCollege) {
            return res.status(409).json({
                success: false,
                message: "College code already exists"
            });
        }

        const existingAdmin = await User.findOne({
            email: request.contactEmail
        });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "Contact email already belongs to an account"
            });
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        // Create college first
        const college = await College.create({
            name: request.collegeName,
            code: request.collegeCode,
            emailDomains: request.emailDomains,
            isActive: true
        });

        try {
            await User.create({
                name: request.contactName,
                email: request.contactEmail,
                password: hashedPassword,
                role: "collegeAdmin",
                collegeId: college._id,
                college: college.name
            });

            request.status = "approved";
            request.reviewedBy = req.user._id;
            request.reviewedAt = new Date();

            await request.save();

        } catch (error) {
            await College.findByIdAndDelete(college._id);
            throw error;
        }

        return res.status(200).json({
            success: true,
            message: "College approved and College Admin created successfully",
            data: {
                collegeId: college._id,
                collegeName: college.name,
                adminEmail: request.contactEmail
            }
        });
    } catch (error) {
        return res.status(error.code === 11000 ? 409 : 500).json({
            success: false,
            message: error.code === 11000
                ? "College code or admin email already exists"
                : error.message
        });
    }
};

// Reject college request
export const rejectCollegeRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { rejectionReason } = req.body;

        const request = await CollegeRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Pending request not found"
            });
        }

        request.status = "rejected";
        request.rejectionReason = rejectionReason?.trim() || "Request rejected by Super Admin";
        request.reviewedBy = req.user._id;
        request.reviewedAt = new Date();

        await request.save();

        return res.status(200).json({
            success: true,
            message: "College request rejected successfully",
            data: request
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
