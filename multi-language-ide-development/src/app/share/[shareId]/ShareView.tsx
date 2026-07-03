"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import Link from "next/link";
import { Copy, Check, ExternalLink, Zap } from "lucide-react";

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), { ssr: false });

interface SharedFile {
  id: string;
  name: string;
  language: string;
  content: string;
  shareId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export default function ShareView({ file }: { file: SharedFile }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(file.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const langLabel: Record<string, string> = {
    python: "🐍 Python 3.12",
    c: "©️ C17",
    cpp: "⚡ C++23",
    java: "☕ Java 21",
    javascript: "🟨 JavaScript",
    typescript: "🔷 TypeScript",
    html: "🌐 HTML5",
    css: "🎨 CSS3",
    json: "📋 JSON",
    markdown: "📝 Markdown",
    rust: "🦀 Rust",
    sql: "🗄️ SQL",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d1117", color: "#e2e8f0", fontFamily: "system-ui, sans-serif" }}>
      {/* Header */}
      <header style={{
        background: "#161b22",
        borderBottom: "1px solid rgba(139,92,246,0.2)",
        padding: "0 24px",
        height: 56,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <Zap size={16} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 15, background: "linear-gradient(135deg, #a78bfa, #67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            NovaCoder
          </span>
        </div>
        <span style={{ color: "rgba(139,92,246,0.6)", fontSize: 14 }}>·</span>
        <span style={{ color: "#94a3b8", fontSize: 13 }}>Shared File</span>
        <div style={{ flex: 1 }} />
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 14px",
            borderRadius: 8,
            background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
            color: "white",
            fontSize: 12,
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          <ExternalLink size={12} />
          Open IDE
        </Link>
      </header>

      {/* File info bar */}
      <div style={{
        background: "#161b22",
        borderBottom: "1px solid rgba(139,92,246,0.15)",
        padding: "12px 24px",
        display: "flex",
        alignItems: "center",
        gap: 16,
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, fontFamily: "monospace", color: "#e2e8f0" }}>
            {file.name}
          </h1>
          <div style={{ display: "flex", gap: 8, marginTop: 4, alignItems: "center" }}>
            <span style={{
              padding: "2px 10px",
              borderRadius: 12,
              fontSize: 11,
              background: "rgba(139,92,246,0.15)",
              border: "1px solid rgba(139,92,246,0.3)",
              color: "#a78bfa",
              fontFamily: "monospace",
            }}>
              {langLabel[file.language] || file.language}
            </span>
            <span style={{ color: "#64748b", fontSize: 11, fontFamily: "monospace" }}>
              {file.content.split("\n").length} lines · {file.content.length} chars
            </span>
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <button
          onClick={handleCopy}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 16px",
            borderRadius: 8,
            border: "none",
            background: copied ? "#22c55e" : "rgba(139,92,246,0.15)",
            color: copied ? "white" : "#a78bfa",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            transition: "all 0.2s",
          }}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied!" : "Copy Code"}
        </button>
      </div>

      {/* Editor */}
      <div style={{ padding: "0", background: "#0d1117" }}>
        <CodeMirror
          value={file.content}
          height="calc(100vh - 130px)"
          theme="dark"
          editable={false}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            syntaxHighlighting: true,
          }}
          style={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          }}
        />
      </div>
    </div>
  );
}
