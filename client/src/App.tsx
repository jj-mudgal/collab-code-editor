import { useEffect } from "react";
import Editor from "./components/layout/Editor";
import Chat from "./components/chat/Chat";
import { send, username } from "./socket";

const ROOM = "room1";

function App() {
  useEffect(() => {
    send({ type: "join", room: ROOM, username });
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <header
        style={{
          height: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          background: "#252526",
          borderBottom: "1px solid #333",
          fontSize: 14,
        }}
      >
        <div style={{ fontWeight: 600, fontSize: 15 }}>
          <span style={{ color: "#4fc1ff" }}>&lt;/&gt;</span> CollabCode
        </div>
        <div style={{ color: "#888" }}>
          Room: <span style={{ color: "#d4d4d4" }}>{ROOM}</span> &nbsp;•&nbsp; You:{" "}
          <span style={{ color: "#4fc1ff" }}>{username}</span>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <Editor />
        <Chat />
      </div>
    </div>
  );
}

export default App;
