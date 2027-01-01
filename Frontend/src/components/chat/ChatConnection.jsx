
import { useState, useEffect, useCallback } from "react";
import socket from "../../services/socket.js";
import api from "../../services/api.js";
import "./ChatConnection.css";

const ChatConnection = ({ chatId }) => {
  const [connected, setConnected] = useState(socket.connected);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    currentUser = null;
  }

  const currentUserId = currentUser?._id;

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    if (!chatId) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/chats/${chatId}/messages`);

      setMessages(response.data.messages || []);
    } catch (err) {
      console.error("Fetch messages error:", err);
      setError("Unable to load messages.");
    } finally {
      setLoading(false);
    }
  }, [chatId]);

  // Socket connection
  useEffect(() => {
    const handleConnect = () => {
      setConnected(true);
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleConnectError = (err) => {
      setConnected(false);
      console.error("Socket connection error:", err.message);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    if (socket.connected) {
      setConnected(true);
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, []);

  // Join chat
  useEffect(() => {
    if (!connected || !chatId) return;

    const handleChatError = (message) => {
      console.error("Chat error:", message);
    };

    socket.on("chatError", handleChatError);
    socket.emit("joinChat", chatId);

    return () => {
      socket.off("chatError", handleChatError);
    };
  }, [connected, chatId]);

  // Receive messages
  useEffect(() => {
    const handleNewMessage = (message) => {
      setMessages((prevMessages) => {
        const exists = prevMessages.some(
          (msg) => msg._id === message._id
        );

        if (exists) return prevMessages;

        return [...prevMessages, message];
      });
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, []);

  // Load messages when chat changes
  useEffect(() => {
    setMessages([]);
    setMessageInput("");

    if (chatId) {
      fetchMessages();
    }
  }, [chatId, fetchMessages]);

  // Send message
  const sendMessage = () => {
    const content = messageInput.trim();

    if (!content || !chatId || !connected) return;

    socket.emit("sendMessage", {
      chatId,
      content
    });

    setMessageInput("");
  };

  return (
    <div className="chat-connection">

      

      <div className="messages-container">

        {loading ? (
          <p>Loading messages...</p>
        ) : error ? (
          <p>{error}</p>
        ) : messages.length === 0 ? (
          <p>No messages yet. Start a conversation!</p>
        ) : (
          messages.map((msg) => {
            const senderId = msg.sender?._id || msg.sender;

            const isMyMessage =
              String(senderId) === String(currentUserId);

            return (
              <div
                key={msg._id}
                className={`message-row ${
                  isMyMessage ? "my-message" : "other-message"
                }`}
              >
                <div className="message-bubble">
                  <p>{msg.content}</p>

                  <small>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </small>
                </div>
              </div>
            );
          })
        )}

      </div>

      <div className="chat-input-container">

        <input
          type="text"
          className="chat-input"
          placeholder="Type your message..."
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
        />

        <button
          className="send-button"
          onClick={sendMessage}
          disabled={!messageInput.trim() || !connected}
        >
          Send
        </button>

      </div>

    </div>
  );
};

export default ChatConnection;
