import dotenv from "dotenv";
dotenv.config();

import connectDB from "./config/db.js";
import User from "./models/User.js";
import College from "./models/College.js";

const migrateAdmin = async () => {
    try {
        await connectDB();

        const adminEmail = process.env.AMITY_ADMIN_EMAIL;

        if (!adminEmail) {
            throw new Error("AMITY_ADMIN_EMAIL missing in .env");
        }

        const college = await College.findOne({
            code: "AMITY-GWALIOR"
        });

        if (!college) {
            throw new Error("Amity college not found");
        }

        const admin = await User.findOne({
            email: adminEmail.toLowerCase(),
            role: "admin"
        });

        if (!admin) {
            throw new Error("Existing admin account not found");
        }

        admin.role = "collegeAdmin";
        admin.collegeId = college._id;
        admin.college = college.name;

        await admin.save();

        console.log("Amity Admin migrated successfully!");
        console.log("Email:", admin.email);
        console.log("Role:", admin.role);
        console.log("College:", admin.college);

        process.exit(0);

    } catch (error) {
        console.error("Migration error:", error.message);
        process.exit(1);
    }
};

migrateAdmin();