
import Chat from "../models/Chat.js";
import User from "../models/User.js";
import Message from "../models/Message.js";

// Get all chats of logged-in user
export const getMyChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id,
      collegeId: req.user.collegeId
    })
      .populate("participants", "name email role profileImage")
      .populate({
        path: "lastMessage",
        select: "content sender createdAt"
      })
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      data: chats
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Create or get existing chat
export const createOrGetChat = async (req, res) => {
  try {
    const { userId } = req.body;
    const loggedInUser = req.user;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    // Verify logged-in user's college
    if (!loggedInUser.collegeId) {
      return res.status(403).json({
        success: false,
        message: "Your college is not assigned"
      });
    }

    // Prevent chatting with yourself
    if (loggedInUser._id.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot chat with yourself"
      });
    }

    // Find other participant
    const otherUser = await User.findById(userId);

    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Only student and alumni can chat
    if (!["student", "alumni"].includes(otherUser.role)) {
      return res.status(403).json({
        success: false,
        message: "Invalid chat participant"
      });
    }

    // Only student-alumni conversations allowed
    const validRoles =
      (loggedInUser.role === "student" && otherUser.role === "alumni") ||
      (loggedInUser.role === "alumni" && otherUser.role === "student");

    if (!validRoles) {
      return res.status(403).json({
        success: false,
        message: "Chat is allowed only between students and alumni"
      });
    }

    // Check blocked account
    if (otherUser.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "This user is unavailable"
      });
    }

    // Verify both users belong to the same college
    if (
      !otherUser.collegeId ||
      otherUser.collegeId.toString() !== loggedInUser.collegeId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only chat with users from your college"
      });
    }

    // Find existing chat within the same college
    let chat = await Chat.findOne({
      participants: { $all: [loggedInUser._id, otherUser._id] },
      collegeId: loggedInUser.collegeId
    }).populate("participants", "name email role profileImage");

    // Create new chat if not found
    if (!chat) {
      chat = await Chat.create({
        participants: [loggedInUser._id, otherUser._id],
        collegeId: loggedInUser.collegeId
      });

      chat = await chat.populate(
        "participants",
        "name email role profileImage"
      );
    }

    return res.status(200).json({
      success: true,
      message: "Chat fetched successfully",
      data: chat
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get messages of a particular chat
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    // Verify chat belongs to user's college
    const chat = await Chat.findOne({
      _id: chatId,
      collegeId: req.user.collegeId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found or access denied"
      });
    }

    const messages = await Message.find({
      chat: chatId,
      collegeId: req.user.collegeId
    })
      .populate("sender", "name email role profileImage")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      messages
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
