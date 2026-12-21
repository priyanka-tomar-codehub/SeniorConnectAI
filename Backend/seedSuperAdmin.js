import dotenv from "dotenv";
dotenv.config();

import connectDB from "./config/db.js";
import User from "./models/User.js";
import bcrypt from "bcryptjs";

const seedSuperAdmin = async () => {
    try {
        await connectDB();

        const { SUPERADMIN_NAME, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } = process.env;

        if (!SUPERADMIN_NAME || !SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) {
            throw new Error("Super Admin environment variables are missing");
        }

        const existingUser = await User.findOne({
            email: SUPERADMIN_EMAIL.toLowerCase()
        });

        if (existingUser) {
            console.log("An account with this email already exists.");
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(SUPERADMIN_PASSWORD, 10);

        const superAdmin = await User.create({
            name: SUPERADMIN_NAME,
            email: SUPERADMIN_EMAIL,
            password: hashedPassword,
            role: "superadmin"
        });

        console.log("Super Admin created successfully!");
        console.log("Email:", superAdmin.email);

        process.exit(0);

    } catch (error) {
        console.error("Super Admin seeding error:", error.message);
        process.exit(1);
    }
};

seedSuperAdmin();