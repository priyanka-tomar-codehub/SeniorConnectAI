
import mongoose from "mongoose";

const collegeRequestSchema = new mongoose.Schema(
    {
        collegeName: {
            type: String,
            required: true,
            trim: true
        },

        collegeCode: {
            type: String,
            required: true,
            uppercase: true,
            trim: true
        },

        emailDomains: [{
            type: String,
            lowercase: true,
            trim: true
        }],

        contactName: {
            type: String,
            required: true,
            trim: true
        },

        contactEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        contactPhone: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        },

        rejectionReason: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const CollegeRequest = mongoose.model(
    "CollegeRequest",
    collegeRequestSchema
);

export default CollegeRequest;
