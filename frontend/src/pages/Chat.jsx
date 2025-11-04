import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";
import MessageList from "../components/MessageList";
import ChatBox from "../components/chatBox";

const Chat = () => {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({ totalChats: 0, totalUsers: 0 });

  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) return;

    // Create socket connection
    const newSocket = io(import.meta.env.VITE_API_URL);
    setSocket(newSocket);

    // Join with user info for server-side tracking
    newSocket.emit("join", { userId: user._id, name: user.name });

    // Listen for incoming messages
    newSocket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    // Listen for user join/leave stats
    newSocket.on("userJoined", (data) => {
      setStats((prev) => ({ ...prev, totalUsers: data.totalUsers }));
    });

    newSocket.on("userLeft", (data) => {
      setStats((prev) => ({ ...prev, totalUsers: data.totalUsers }));
    });

    newSocket.on("statsUpdate", (data) => setStats(data));

    // Fetch initial chat history & stats
    (async () => {
      try {
        const { data } = await API.get("/chats");
        setMessages(data);

        const statsData = await API.get("/chats/stats");
        setStats(statsData.data);
      } catch (err) {
        console.error("Failed to fetch chat data:", err);
      }
    })();

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Send message handler
  const handleSendMessage = (msg) => {
    if (socket) {
      socket.emit("sendMessage", { userId: user._id, message: msg });
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="bg-blue-600 text-white p-4 flex justify-between items-center shadow">
        <h2 className="text-lg font-semibold">LiveChat PalmMind | {user.name}</h2>
        <button
          onClick={logout}
          className="bg-white text-blue-600 px-3 py-1 rounded hover:bg-gray-100"
        >
          Logout
        </button>
      </header>

      <div className="flex-1 overflow-y-auto">
        <MessageList messages={messages} userId={user._id} />
      </div>

      <ChatBox onSend={handleSendMessage} />

      <footer className="text-center text-xs text-gray-500 py-2 border-t bg-gray-100">
        Total Users: {stats.totalUsers} | Total Messages: {stats.totalChats}
      </footer>
    </div>
  );
};

export default Chat;
