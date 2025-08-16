import React from "react";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Monitor,
  MessageSquare,
  Users,
  Send,
  X,
} from "lucide-react";

// Chat Panel Component
const ChatPanel = ({
  messages,
  newMessage,
  setNewMessage,
  sendMessage,
  onClose,
}) => {
  return (
    <div className="w-80 bg-white border-l border-gray-300 flex flex-col">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h3 className="font-semibold text-gray-900">Chat</h3>
        <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded">
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={index} className="flex flex-col">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span className="font-medium">{message.username}</span>
                <span>{new Date(message.timestamp).toLocaleTimeString()}</span>
              </div>
              <p className="text-gray-900 mt-1 bg-gray-50 p-2 rounded">
                {message.message}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Video Controls Component
const VideoControls = ({
  isVideoOn,
  isAudioOn,
  isScreenSharing,
  toggleVideo,
  toggleAudio,
  toggleScreenSharing,
  leaveRoom,
}) => {
  return (
    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center space-x-4 bg-gray-800 px-6 py-3 rounded-full shadow-lg">
      <button
        onClick={toggleVideo}
        className={`p-3 rounded-full transition ${
          isVideoOn
            ? "bg-gray-700 hover:bg-gray-600"
            : "bg-red-600 hover:bg-red-700"
        }`}
        title={isVideoOn ? "Turn off camera" : "Turn on camera"}
      >
        {isVideoOn ? (
          <Video className="w-6 h-6 text-white" />
        ) : (
          <VideoOff className="w-6 h-6 text-white" />
        )}
      </button>

      <button
        onClick={toggleAudio}
        className={`p-3 rounded-full transition ${
          isAudioOn
            ? "bg-gray-700 hover:bg-gray-600"
            : "bg-red-600 hover:bg-red-700"
        }`}
        title={isAudioOn ? "Mute microphone" : "Unmute microphone"}
      >
        {isAudioOn ? (
          <Mic className="w-6 h-6 text-white" />
        ) : (
          <MicOff className="w-6 h-6 text-white" />
        )}
      </button>

      <button
        onClick={toggleScreenSharing}
        className={`p-3 rounded-full transition ${
          isScreenSharing
            ? "bg-blue-600 hover:bg-blue-700"
            : "bg-gray-700 hover:bg-gray-600"
        }`}
        title={isScreenSharing ? "Stop sharing screen" : "Share screen"}
      >
        <Monitor className="w-6 h-6 text-white" />
      </button>

      <button
        onClick={leaveRoom}
        className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition"
        title="Leave room"
      >
        <PhoneOff className="w-6 h-6 text-white" />
      </button>
    </div>
  );
};

// Main VideoCall Component
const VideoCall = ({
  room,
  user,
  participants,
  showChat,
  setShowChat,
  isVideoOn,
  isAudioOn,
  isScreenSharing,
  toggleVideo,
  toggleAudio,
  toggleScreenSharing,
  leaveRoom,
  messages,
  newMessage,
  setNewMessage,
  sendMessage,
  localVideoRef,
  remoteVideoRef,
}) => {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <header className="bg-gray-800 text-white p-4 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">{room?.name}</h2>
          <p className="text-gray-300 text-sm">Room ID: {room?.roomId}</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowChat(!showChat)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition ${
              showChat
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>Chat</span>
            {messages.length > 0 && !showChat && (
              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 ml-1">
                {messages.length}
              </span>
            )}
          </button>
          <div className="flex items-center space-x-2 bg-gray-700 px-3 py-2 rounded-lg">
            <Users className="w-5 h-5" />
            <span>
              {participants.length + 1} participant
              {participants.length !== 0 ? "s" : ""}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Area */}
        <div
          className={`flex-1 relative transition-all duration-300 ${
            showChat ? "mr-80" : ""
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 h-full">
            {/* Local Video */}
            <div className="relative bg-black rounded-lg overflow-hidden shadow-lg">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-sm">
                {user?.username} (You)
              </div>
              {!isVideoOn && (
                <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                  <div className="text-center">
                    <VideoOff className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-400">Camera is off</p>
                  </div>
                </div>
              )}
              {!isAudioOn && (
                <div className="absolute top-4 left-4 bg-red-600 text-white p-2 rounded-full">
                  <MicOff className="w-4 h-4" />
                </div>
              )}
            </div>

            {/* Remote Video */}
            <div className="relative bg-gray-800 rounded-lg overflow-hidden shadow-lg flex items-center justify-center">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="text-gray-400 text-center">
                <Users className="w-16 h-16 mx-auto mb-4" />
                <p className="text-lg font-medium">
                  Waiting for participants...
                </p>
                <p className="text-sm mt-2">
                  Share the Room ID to invite others
                </p>
              </div>
            </div>
          </div>

          {/* Video Controls */}
          <VideoControls
            isVideoOn={isVideoOn}
            isAudioOn={isAudioOn}
            isScreenSharing={isScreenSharing}
            toggleVideo={toggleVideo}
            toggleAudio={toggleAudio}
            toggleScreenSharing={toggleScreenSharing}
            leaveRoom={leaveRoom}
          />
        </div>

        {/* Chat Panel */}
        {showChat && (
          <ChatPanel
            messages={messages}
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            sendMessage={sendMessage}
            onClose={() => setShowChat(false)}
          />
        )}
      </div>
    </div>
  );
};

export default VideoCall;
