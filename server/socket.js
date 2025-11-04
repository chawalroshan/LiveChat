import Chat from "./models/chatModel.js";
import User from "./models/userModel.js";

export const socketConnection = (io) => {
  let onlineUsers = new Map();

  io.on("connection", (socket) => {
    console.log(`🟢 User connected: ${socket.id}`);

    // 🧍‍♂️ When a user joins (after login)
    socket.on("join", async (userData) => {
      // userData = { userId, name }
      if (userData?.userId) {
        onlineUsers.set(socket.id, userData.userId);
        console.log(`${userData.name} joined the chat`);

        // Notify everyone that a user joined
        io.emit("userJoined", {
          message: `${userData.name} joined the chat`,
          totalUsers: onlineUsers.size,
        });
      }
    });

    // 💬 Handle new message
    socket.on("sendMessage", async (data) => {
      try {
        const { userId, message } = data;

        if (!userId || !message) return;

        // Save to DB
        const newChat = await Chat.create({
          sender: userId,
          message,
        });

        const populatedChat = await Chat.findById(newChat._id).populate(
          "sender",
          "name email"
        );

        // Emit message to all clients
        io.emit("receiveMessage", populatedChat);

        // Count stats
        const totalChats = await Chat.countDocuments();
        const totalUsers = await User.countDocuments();

        io.emit("statsUpdate", { totalChats, totalUsers });
      } catch (error) {
        console.error("Socket message error:", error);
      }
    });

    // 🔴 When user disconnects
    socket.on("disconnect", () => {
      const userId = onlineUsers.get(socket.id);
      onlineUsers.delete(socket.id);

      console.log(`🔴 User disconnected: ${socket.id}`);

      io.emit("userLeft", {
        message: `A user left the chat`,
        totalUsers: onlineUsers.size,
      });
    });
  });
};
