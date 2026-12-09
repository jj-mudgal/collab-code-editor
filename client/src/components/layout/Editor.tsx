import Editor from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import { send, onMessage } from "../../socket";
import { renderRemoteCursor } from "../../remoteCursor";

const CodeEditor = () => {
  const [editor, setEditor] = useState<any>(null);
  const isRemote = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!editor) return;

    const applyRemote = (code: string) => {
      if (editor.getValue() === code) return;
      const pos = editor.getPosition();
      isRemote.current = true;
      editor.setValue(code);
      isRemote.current = false;
      if (pos) editor.setPosition(pos);
    };

    const unsubscribe = onMessage((data) => {
      if (data.type === "sync" && !data.code) return;
      if (data.type === "code-change" || data.type === "sync") applyRemote(data.code);
      if (data.type === "cursor-move") renderRemoteCursor(editor, data.line, data.column);
    });

    const cursorSub = editor.onDidChangeCursorPosition((e: any) => {
      send({ type: "cursor-move", line: e.position.lineNumber, column: e.position.column });
    });

    send({ type: "request-sync" });

    return () => {
      unsubscribe();
      cursorSub.dispose();
    };
  }, [editor]);

  const handleChange = (value: string | undefined) => {
    if (isRemote.current) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => send({ type: "code-change", code: value ?? "" }),
      300
    );
  };

  return (
    <div style={{ flex: 1, minWidth: 0, height: "100%" }}>
      <Editor
        height="100%" theme="vs-dark"
        defaultLanguage="javascript"
        defaultValue="// start coding"
        onMount={(ed) => setEditor(ed)}
        onChange={handleChange}
      />
    </div>
  );
};

export default CodeEditor;