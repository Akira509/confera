class SocketService {
  constructor(io) {
    this.io = io;
    this.setupSocketHandlers();
  }

  setupSocketHandlers() {
    this.io.on("connection", (socket) => {
      console.log("User connected:", socket.id);

      // Join room
      socket.on("join-room", (roomId, userId) => {
        socket.join(roomId);
        socket.to(roomId).emit("user-connected", userId);
        console.log(`User ${userId} joined room ${roomId}`);

        // Handle disconnect
        socket.on("disconnect", () => {
          socket.to(roomId).emit("user-disconnected", userId);
          console.log(`User ${userId} disconnected from room ${roomId}`);
        });
      });

      // WebRTC signaling
      socket.on("offer", (offer, roomId) => {
        socket.to(roomId).emit("offer", offer, socket.id);
      });

      socket.on("answer", (answer, roomId) => {
        socket.to(roomId).emit("answer", answer, socket.id);
      });

      socket.on("ice-candidate", (candidate, roomId) => {
        socket.to(roomId).emit("ice-candidate", candidate, socket.id);
      });

      // Chat messages
      socket.on("chat-message", (message, roomId, username) => {
        this.io.to(roomId).emit("chat-message", {
          message,
          username,
          timestamp: new Date().toISOString(),
        });
      });

      // Screen sharing
      socket.on("screen-share-start", (roomId) => {
        socket.to(roomId).emit("screen-share-start", socket.id);
      });

      socket.on("screen-share-stop", (roomId) => {
        socket.to(roomId).emit("screen-share-stop", socket.id);
      });
    });
  }
}

module.exports = SocketService;
