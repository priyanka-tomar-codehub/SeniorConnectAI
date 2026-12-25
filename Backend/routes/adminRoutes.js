import express from "express";
import protect, { collegeAdminOnly } from "../middleware/authMiddleware.js";
import {
    getAdminDashboard,
    getAllStudents,
    toggleStudentBlock,
    getAllAlumni,
    toggleAlumniBlock,
    getPendingAlumni,
    updateAlumniVerification,
    getAllBookings
} from "../controllers/adminController.js";



const router = express.Router();


router.get("/dashboard", protect, collegeAdminOnly, getAdminDashboard);
router.get("/students", protect, collegeAdminOnly, getAllStudents);

router.patch("/students/:id/block", protect, collegeAdminOnly, toggleStudentBlock);

router.get("/alumni", protect, collegeAdminOnly, getAllAlumni);

router.patch(
    "/alumni/:id/block",
    protect,
    collegeAdminOnly,
    toggleAlumniBlock
);

router.get(
    "/pending-alumni",
    protect,
    collegeAdminOnly,
    getPendingAlumni
);

router.patch(
    "/alumni/:id/verification",
    protect,
    collegeAdminOnly,
    updateAlumniVerification
);


router.get("/bookings", protect, collegeAdminOnly, getAllBookings);

export default router;