
import express from "express";
import {
    submitCollegeRequest
} from "../controllers/collegeRequestController.js";

const router = express.Router();

// Public college registration request
router.post("/submit", submitCollegeRequest);

export default router;
