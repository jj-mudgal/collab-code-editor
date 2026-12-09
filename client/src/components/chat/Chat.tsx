import { useState, useEffect, useRef } from "react";
import { send, onMessage, username } from "../../socket";

type Message = { username: string; message: string; timestamp: number };

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      onMessage((data) => {
        if (data.type === "chat") setMessages((prev) => [...prev, data]);
      }),
    []
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;
    const msg = { type: "chat", message: text, username, timestamp: Date.now() };
    setMessages((prev) => [...prev, msg]);
    send(msg);
    setInput("");
  };

  return (
    <div
      style={{
        width: 280,
        display: "flex",
        flexDirection: "column",
        borderLeft: "1px solid #333",
        background: "#252526",
        padding: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 4 }}>Chat</div>
      <div style={{ fontSize: 12, color: "#888", marginBottom: 10 }}>You are {username}</div>
      <div style={{ flex: 1, overflowY: "auto", marginBottom: 10, fontSize: 14 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <strong style={{ color: m.username === username ? "#4fc1ff" : "#ce9178" }}>
              {m.username}
            </strong>
            <div>{m.message}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <input
        style={{
          padding: 8,
          marginBottom: 6,
          background: "#3c3c3c",
          color: "#d4d4d4",
          border: "1px solid #555",
          borderRadius: 4,
        }}
        placeholder="Type a message..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />
      <button
        style={{
          padding: 8,
          background: "#0e639c",
          color: "white",
          border: "none",
          borderRadius: 4,
          cursor: "pointer",
        }}
        onClick={sendMessage}
      >
        Send
      </button>
    </div>
  );
};

export default Chat;
