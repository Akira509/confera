const http = require("http");
const socketIo = require("socket.io");
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/database");
const SocketService = require("./services/socketService");

const server = http.createServer(app);

// Socket.io setup
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Initialize socket service
new SocketService(io);

// Connect to database
connectDB();

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
