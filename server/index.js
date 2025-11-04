import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { socketConnection } from "./socket.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// CORS for frontend
app.use(
  cors({
    origin: "http://localhost:5173", // your frontend
    credentials: true,
  })
);


// API Routes
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);

// Create HTTP + Socket server
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // frontend
    methods: ["GET", "POST"],
    credentials: true,
  },
});

socketConnection(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
