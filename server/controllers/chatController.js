import Chat from "../models/chatModel.js";
import User from "../models/userModel.js";

// @desc    Save chat message
// @route   POST /api/chats
// @access  Private
export const saveChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const chat = await Chat.create({
      sender: req.user._id,
      message,
    });

    res.status(201).json(chat);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get all chat messages
// @route   GET /api/chats
// @access  Private
export const getAllChats = async (req, res) => {
  try {
    const chats = await Chat.find()
      .populate("sender", "name email")
      .sort({ createdAt: 1 }); // oldest to newest

    res.json(chats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get chat statistics
// @route   GET /api/chats/stats
// @access  Private (Admin)
export const getChatStats = async (req, res) => {
  try {
    const totalChats = await Chat.countDocuments();
    const totalUsers = await User.countDocuments();

    res.json({ totalChats, totalUsers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
