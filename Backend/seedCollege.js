import dotenv from "dotenv";
dotenv.config();

import connectDB from "./config/db.js";
import College from "./models/College.js";

const seedCollege = async () => {
    try {
        await connectDB();

        const college = await College.findOneAndUpdate(
            { code: "AMITY-GWALIOR" },
            {
                name: "Amity University Madhya Pradesh",
                code: "AMITY-GWALIOR",
                emailDomains: [],
                isActive: true
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        console.log("College created/updated:", college);
        process.exit(0);

    } catch (error) {
        console.error("College seeding error:", error.message);
        process.exit(1);
    }
};

seedCollege();