
import dotenv from "dotenv";
dotenv.config();

import connectDB from "./config/db.js";
import User from "./models/User.js";
import College from "./models/College.js";
import Slot from "./models/Slot.js";
import Booking from "./models/Booking.js";

const migrateCollegeData = async () => {
  try {
    await connectDB();

    const college = await College.findOne({
      code: "AMITY-GWALIOR",
      isActive: true,
    });

    if (!college) {
      throw new Error("Amity college not found or inactive");
    }

    const collegeId = college._id;

    const amityNames = [
      "Amity University",
      "Amity University Gwalior",
      "Amity University Madhya Pradesh",
    ];

    // Resolve existing or legacy college information
    const resolveCollegeId = (user) => {
      if (user?.collegeId) return user.collegeId;

      if (amityNames.includes(user?.college)) {
        return collegeId;
      }

      return null;
    };

    console.log("Starting migration for:", college.name);

    // 1. Find users requiring migration
    const users = await User.find({
      role: { $in: ["student", "alumni"] },
      college: { $in: amityNames },
      $or: [
        { collegeId: { $exists: false } },
        { collegeId: null },
      ],
    });

    // 2. Prepare slot migration
    const slots = await Slot.find({
      $or: [
        { collegeId: { $exists: false } },
        { collegeId: null },
      ],
    });

    const slotUpdates = [];

    for (const slot of slots) {
      const mentor = await User.findById(slot.mentor);
      const mentorCollegeId = resolveCollegeId(mentor);

      if (!mentorCollegeId) {
        throw new Error(
          `Cannot identify college for slot ${slot._id}`
        );
      }

      slotUpdates.push({
        id: slot._id,
        collegeId: mentorCollegeId,
      });
    }

    // 3. Prepare booking migration
    const bookings = await Booking.find({
      $or: [
        { collegeId: { $exists: false } },
        { collegeId: null },
      ],
    });

    const bookingUpdates = [];

    for (const booking of bookings) {
      const student = await User.findById(booking.student);
      const mentor = await User.findById(booking.mentor);

      const studentCollegeId = resolveCollegeId(student);
      const mentorCollegeId = resolveCollegeId(mentor);

      if (!studentCollegeId || !mentorCollegeId) {
        throw new Error(
          `Cannot identify college for booking ${booking._id}`
        );
      }

      if (
        studentCollegeId.toString() !==
        mentorCollegeId.toString()
      ) {
        throw new Error(
          `College mismatch in booking ${booking._id}`
        );
      }

      bookingUpdates.push({
        id: booking._id,
        collegeId: studentCollegeId,
      });
    }

    // 4. Pre-migration summary
    console.log("\nMigration preview:");
    console.log("Users:", users.length);
    console.log("Slots:", slotUpdates.length);
    console.log("Bookings:", bookingUpdates.length);

    // 5. Migrate users
    for (const user of users) {
      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            collegeId,
            college: college.name,
          },
        }
      );
    }

    // 6. Migrate slots
    for (const slot of slotUpdates) {
      await Slot.updateOne(
        {
          _id: slot.id,
          $or: [
            { collegeId: { $exists: false } },
            { collegeId: null },
          ],
        },
        {
          $set: { collegeId: slot.collegeId },
        }
      );
    }

    // 7. Migrate bookings
    for (const booking of bookingUpdates) {
      await Booking.updateOne(
        {
          _id: booking.id,
          $or: [
            { collegeId: { $exists: false } },
            { collegeId: null },
          ],
        },
        {
          $set: { collegeId: booking.collegeId },
        }
      );
    }

    console.log("\nMigration completed successfully!");
    console.log("College:", college.name);
    console.log("Users migrated:", users.length);
    console.log("Slots migrated:", slotUpdates.length);
    console.log("Bookings migrated:", bookingUpdates.length);

    process.exit(0);

  } catch (error) {
    console.error("\nMigration failed:", error.message);
    process.exit(1);
  }
};

migrateCollegeData();
