import express from "express";
import {
  saveChat,
  getAllChats,
  getChatStats,
} from "../controllers/chatController.js";
import { protect} from "../middleware/authMiddleware.js";

const router = express.Router();

// Save message
router.post("/", protect, saveChat);

// Get chat history
router.get("/", protect, getAllChats);

// Get stats (authenticated users)
router.get("/stats", protect, getChatStats);

export default router;
