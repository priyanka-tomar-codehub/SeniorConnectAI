import express from "express";
import College from "../models/College.js";

const router = express.Router();

// Get all active colleges
router.get("/", async (req, res) => {
    try {
        const colleges = await College.find({ isActive: true })
            .select("_id name code")
            .sort({ name: 1 });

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
});

export default router;


