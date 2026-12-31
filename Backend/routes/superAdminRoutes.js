import express from "express";
import protect, { superAdminOnly } from "../middleware/authMiddleware.js";

import {
    getSuperAdminDashboard,
    getAllColleges,
    createCollege,
    updateCollege,
    toggleCollegeStatus,
    getCollegeRequests,
    approveCollegeRequest,
    rejectCollegeRequest
} from "../controllers/superAdminController.js";

const router = express.Router();

router.use(protect, superAdminOnly);

router.get("/dashboard", getSuperAdminDashboard);

router.get("/colleges", getAllColleges);
router.post("/colleges", createCollege);
router.put("/colleges/:id", updateCollege);
router.patch("/colleges/:id/status", toggleCollegeStatus);

router.get("/requests", getCollegeRequests);
router.patch("/requests/:id/approve", approveCollegeRequest);
router.patch("/requests/:id/reject", rejectCollegeRequest);

export default router;
