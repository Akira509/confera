import React, { useState, useEffect, useRef } from "react";

// Import components
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import VideoCall from "./components/VideoCall";

const ConferaApp = () => {
  // View state
  const [currentView, setCurrentView] = useState("login");
  const [isLogin, setIsLogin] = useState(true);

  // User and room state
  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);

  // Media state
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showChat, setShowChat] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form states
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [roomName, setRoomName] = useState("");
  const [joinRoomId, setJoinRoomId] = useState("");

  // Refs
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const socketRef = useRef(null);

  // API Base URL
  const API_URL = "/api";

  // Authentication Functions
  const handleAuth = async () => {
    setLoading(true);
    setError("");

    try {
      const endpoint = isLogin ? "/login" : "/register";
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("token", data.token);
      setUser(data.user);
      setCurrentView("dashboard");

      // Clear form data after successful auth
      setFormData({ username: "", email: "", password: "" });
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setCurrentView("login");
    setFormData({ username: "", email: "", password: "" });
    setRoomName("");
    setJoinRoomId("");
    setError("");
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
  };

  // View Navigation Functions
  const switchToLogin = () => {
    setIsLogin(true);
    setCurrentView("login");
    setError("");
  };

  const switchToSignup = () => {
    setIsLogin(false);
    setCurrentView("signup");
    setError("");
  };

  // Room Functions
  const createRoom = async () => {
    if (!roomName.trim()) {
      setError("Please enter a room name");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/rooms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: roomName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create room");
      }

      setRoom(data.room);
      setCurrentView("room");
      initializeSocket();
    } catch (err) {
      setError(err.message || "Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    if (!joinRoomId.trim()) {
      setError("Please enter a room ID");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/rooms/${joinRoomId}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to join room");
      }

      setRoom(data.room);
      setCurrentView("room");
      initializeSocket();
    } catch (err) {
      setError(err.message || "Failed to join room");
    } finally {
      setLoading(false);
    }
  };

  // Socket.io Functions (Simulated for demo)
  const initializeSocket = () => {
    console.log("Socket initialized for room:", room?.roomId);

    socketRef.current = {
      emit: (event, ...args) => console.log("Socket emit:", event, args),
      on: (event, callback) => console.log("Socket on:", event),
      disconnect: () => console.log("Socket disconnected"),
    };
  };

  // Media Functions
  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing media devices:", err);
      setError(
        "Camera/microphone access denied. Please allow access and refresh the page."
      );
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioOn(audioTrack.enabled);
      }
    }
  };

  const toggleScreenSharing = () => {
    setIsScreenSharing(!isScreenSharing);
    // TODO: Implement actual screen sharing logic
    console.log("Screen sharing:", !isScreenSharing);
  };

  // Chat Functions
  const sendMessage = () => {
    if (newMessage.trim() && socketRef.current && user) {
      const messageData = {
        message: newMessage,
        username: user.username,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, messageData]);
      socketRef.current.emit(
        "chat-message",
        newMessage,
        room.roomId,
        user.username
      );
      setNewMessage("");
    }
  };

  // Leave room function
  const leaveRoom = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    setRoom(null);
    setMessages([]);
    setShowChat(false);
    setRoomName("");
    setJoinRoomId("");
    setCurrentView("dashboard");
  };

  // Initialize media when entering room
  useEffect(() => {
    if (currentView === "room") {
      initializeMedia();
    }

    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [currentView]);

  // Check for existing token on app load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setCurrentView("dashboard");
      setUser({ username: "User" });
    }
  }, []);

  // Clear errors when switching views
  useEffect(() => {
    setError("");
  }, [currentView]);

  // Render based on current view
  if (currentView === "login") {
    return (
      <Login
        formData={formData}
        setFormData={setFormData}
        handleAuth={handleAuth}
        loading={loading}
        error={error}
        setError={setError}
        switchToSignup={switchToSignup}
      />
    );
  }

  if (currentView === "signup") {
    return (
      <Signup
        formData={formData}
        setFormData={setFormData}
        handleAuth={handleAuth}
        loading={loading}
        error={error}
        setError={setError}
        switchToLogin={switchToLogin}
      />
    );
  }

  if (currentView === "dashboard") {
    return (
      <Dashboard
        user={user}
        logout={logout}
        roomName={roomName}
        setRoomName={setRoomName}
        joinRoomId={joinRoomId}
        setJoinRoomId={setJoinRoomId}
        createRoom={createRoom}
        joinRoom={joinRoom}
        loading={loading}
        error={error}
      />
    );
  }

  if (currentView === "room") {
    return (
      <VideoCall
        room={room}
        user={user}
        participants={participants}
        showChat={showChat}
        setShowChat={setShowChat}
        isVideoOn={isVideoOn}
        isAudioOn={isAudioOn}
        isScreenSharing={isScreenSharing}
        toggleVideo={toggleVideo}
        toggleAudio={toggleAudio}
        toggleScreenSharing={toggleScreenSharing}
        leaveRoom={leaveRoom}
        messages={messages}
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        sendMessage={sendMessage}
        localVideoRef={localVideoRef}
        remoteVideoRef={remoteVideoRef}
      />
    );
  }

  return null;
};

export default ConferaApp;
