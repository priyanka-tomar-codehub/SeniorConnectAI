import dotenv from "dotenv";
dotenv.config();

import connectDB from "./config/db.js";
import User from "./models/User.js";
import Slot from "./models/Slot.js";
import Booking from "./models/Booking.js";

const auditData = async () => {
    try {
        await connectDB();

        const usersWithoutCollege = await User.countDocuments({
            collegeId: { $exists: false },
            role: { $in: ["student", "alumni", "collegeAdmin"] }
        });

        const slotsWithoutCollege = await Slot.countDocuments({
            collegeId: { $exists: false }
        });

        const bookingsWithoutCollege = await Booking.countDocuments({
            collegeId: { $exists: false }
        });

        const collegeNames = await User.distinct("college", {
            role: { $in: ["student", "alumni", "admin", "collegeAdmin"] }
        });

        console.log("\n===== COLLEGE DATA AUDIT =====");

        console.log("Users without collegeId:", usersWithoutCollege);
        console.log("Slots without collegeId:", slotsWithoutCollege);
        console.log("Bookings without collegeId:", bookingsWithoutCollege);

        console.log("Existing college names:", collegeNames);

        console.log("==============================\n");

        process.exit(0);

    } catch (error) {
        console.error("Audit error:", error.message);
        process.exit(1);
    }
};

auditData();