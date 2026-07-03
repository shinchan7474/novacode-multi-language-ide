"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo } from "react";
import { Language, Theme } from "@/types/ide";

// Dynamically import CodeMirror to avoid SSR issues
const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), { ssr: false });

interface CodeEditorProps {
  value: string;
  language: Language;
  theme: Theme;
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  onChange: (value: string) => void;
}

export default function CodeEditor({
  value,
  language,
  theme,
  fontSize,
  tabSize,
  wordWrap,
  onChange,
}: CodeEditorProps) {
  const getLanguageExtension = useCallback(async () => {
    switch (language) {
      case "python":
        const { python } = await import("@codemirror/lang-python");
        return python();
      case "c":
      case "cpp":
        const { cpp } = await import("@codemirror/lang-cpp");
        return cpp();
      case "java":
        const { java } = await import("@codemirror/lang-java");
        return java();
      case "javascript":
        const { javascript } = await import("@codemirror/lang-javascript");
        return javascript();
      case "typescript":
        const { javascript: ts } = await import("@codemirror/lang-javascript");
        return ts({ typescript: true });
      case "html":
        const { html } = await import("@codemirror/lang-html");
        return html();
      case "css":
        const { css } = await import("@codemirror/lang-css");
        return css();
      case "json":
        const { json } = await import("@codemirror/lang-json");
        return json();
      case "rust":
        const { rust } = await import("@codemirror/lang-rust");
        return rust();
      case "sql":
        const { sql } = await import("@codemirror/lang-sql");
        return sql();
      case "markdown":
        const { markdown } = await import("@codemirror/lang-markdown");
        return markdown();
      default:
        const { python: def } = await import("@codemirror/lang-python");
        return def();
    }
  }, [language]);

  const editorTheme = useMemo(() => {
    if (theme === "light") return "light";
    return "dark";
  }, [theme]);

  const themeStyle = useMemo(() => {
    if (theme === "high-contrast") {
      return {
        background: "#000000",
        color: "#ffffff",
        fontSize: `${fontSize}px`,
      };
    }
    if (theme === "dark") {
      return {
        background: "#0d1117",
        color: "#e6edf3",
        fontSize: `${fontSize}px`,
      };
    }
    return {
      background: "#ffffff",
      color: "#24292f",
      fontSize: `${fontSize}px`,
    };
  }, [theme, fontSize]);

  return (
    <div style={{ flex: 1, overflow: "hidden", height: "100%", ...themeStyle }}>
      <CodeMirror
        value={value}
        height="100%"
        theme={editorTheme}
        onChange={onChange}
        extensions={[]}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          highlightActiveLineGutter: true,
          highlightSpecialChars: true,
          history: true,
          drawSelection: true,
          syntaxHighlighting: true,
          crosshairCursor: false,
          highlightActiveLine: true,
          highlightSelectionMatches: true,
          closeBracketsKeymap: true,
          searchKeymap: true,
          foldKeymap: true,
          completionKeymap: true,
          lintKeymap: true,
        }}
        style={{
          height: "100%",
          fontSize: fontSize,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
        }}
      />
    </div>
  );
}
