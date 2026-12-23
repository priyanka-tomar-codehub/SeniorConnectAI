import Booking from "../models/Booking.js";
import Slot from "../models/Slot.js";
import ApiResponse from "../utils/ApiResponse.js";

export const bookslot = async (req, res) => {
    try {
        const { slotId } = req.body;

        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can book slots"
            });
        }

        if (!slotId) {
            return res.status(400).json({
                success: false,
                message: "Slot ID is required"
            });
        }

        // Find and reserve slot atomically
        const slot = await Slot.findOneAndUpdate(
            {
                _id: slotId,
                collegeId: req.user.collegeId,
                status: "available"
            },
            {
                $set: { status: "booked" }
            },
            { new: true }
        );

        if (!slot) {
            return res.status(404).json({
                success: false,
                message: "Slot not available or does not belong to your college"
            });
        }

        try {
            const booking = await Booking.create({
                mentor: slot.mentor,
                student: req.user._id,
                slot: slot._id,
                collegeId: req.user.collegeId
            });

            return res.status(201).json(
                new ApiResponse(
                    201,
                    "Slot booked successfully",
                    booking
                )
            );

        } catch (error) {
            // Restore slot if booking creation fails
           await Slot.findOneAndUpdate(
            {
                _id: slot._id,
                collegeId: req.user.collegeId,
                status: "booked"
            },
            {
                $set: { status: "available" }
            }
        );

            throw error;
        }

    } catch (error) {
        return res.status(500).json(
            new ApiResponse(500, "Internal Server Error", error.message)
        );
    }
};
export const getMyBookings = async (req, res) => {
  try {
    if (req.user.role !== "student") {
  return res.status(403).json({
    success: false,
    message: "Only students can access their bookings"
  });
}
    const bookings = await Booking.find({
      student: req.user._id,
      collegeId: req.user.collegeId
    })
      .populate("mentor", "name email")
      .populate("slot");

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMentorBookings = async (req, res) => {
  try {
    if (req.user.role !== "alumni") {
  return res.status(403).json({
    success: false,
    message: "Only alumni can access their bookings"
  });
}
    const bookings = await Booking.find({
      mentor: req.user._id,
      collegeId: req.user.collegeId
    })
      .populate("student", "name email")
      .populate("slot");

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, collegeId: req.user.collegeId });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (booking.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to complete this booking"
      });
    }

    if (booking.status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed bookings can be completed"
      });
    }

    booking.status = "completed";
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking completed successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const booking = await Booking.findOne({ _id: bookingId, collegeId: req.user.collegeId });
    
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (booking.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to cancel this booking"
      });
    }


    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled"
      });
    }

    booking.status = "cancelled";
    await booking.save();

    // Update the slot status to available
   
     const slot = await Slot.findOne({
    _id: booking.slot,
    collegeId: req.user.collegeId,
    status: "booked"
    });
    if (slot) {
      slot.status = "available";
      await slot.save();
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully"
    });

    


  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const addMeetingLink = async (req, res) => {
  try {
    const { meetingLink } = req.body;
    const booking = await Booking.findOne({ _id: req.params.id, collegeId: req.user.collegeId });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Only assigned alumni can add the meeting link
    if (booking.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the assigned alumni can add a meeting link"
      });
    }

    // Meeting link can only be added to confirmed bookings
    if (booking.status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Meeting link can only be added to confirmed bookings"
      });
    }

    // Validate Google Meet URL
    let parsedUrl;

    try {
      parsedUrl = new URL(meetingLink);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Google Meet link"
      });
    }

    if (
      parsedUrl.protocol !== "https:" ||
      parsedUrl.hostname !== "meet.google.com"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Google Meet URL"
      });
    }

    booking.meetingLink = meetingLink;
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Meeting link saved successfully",
      data: booking
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};