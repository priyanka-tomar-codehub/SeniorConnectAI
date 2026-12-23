import dotenv from "dotenv";
dotenv.config();

import connectDB from "./config/db.js";
import User from "./models/User.js";
import Slot from "./models/Slot.js";
import Booking from "./models/Booking.js";

const auditDetails = async () => {
    try {
        await connectDB();

        console.log("\n--- USERS WITHOUT COLLEGE ID ---");

        const users = await User.find({
            collegeId: { $exists: false },
            role: { $in: ["student", "alumni", "collegeAdmin"] }
        }).select("name email role college");

        console.log(users);

        console.log("\n--- ALL COLLEGE USERS ---");

        const allUsers = await User.find({
            role: { $in: ["student", "alumni", "admin", "collegeAdmin"] }
        }).select("name email role college collegeId");

        console.log(allUsers);

        console.log("\n--- SLOTS WITHOUT COLLEGE ID ---");

        const slots = await Slot.find({
            collegeId: { $exists: false }
        }).populate("mentor", "name email college role");

        console.log(slots);

        console.log("\n--- BOOKINGS WITHOUT COLLEGE ID ---");

        const bookings = await Booking.find({
            collegeId: { $exists: false }
        })
        .populate("student", "name email college")
        .populate("mentor", "name email college")
        .populate("slot");

        console.log(bookings);

        process.exit(0);

    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

auditDetails();