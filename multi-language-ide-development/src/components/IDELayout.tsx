"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Save,
  Share2,
  Settings,
  Sun,
  Moon,
  Contrast,
  Undo2,
  Redo2,
  Play,
  Copy,
  Check,
  ChevronDown,
  Search,
  FileCode2,
  Zap,
  Terminal,
  X,
} from "lucide-react";
import { IDEFile, Language, Theme } from "@/types/ide";
import FileSidebar from "./FileSidebar";
import CodeEditor from "./CodeEditor";
import { NewFileModal, ShareModal, OpenFromLinkModal, SettingsModal } from "./Modals";
import toast from "react-hot-toast";

const LANGUAGE_DEFAULTS: Record<Language, string> = {
  python: `# Python 3.12
# Welcome to NovaCoder IDE

def greet(name: str) -> str:
    """Return a greeting message."""
    return f"Hello, {name}! 🚀"

if __name__ == "__main__":
    message = greet("World")
    print(message)
`,
  c: `/* C17 - NovaCoder IDE */
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    printf("Hello, World! 🚀\\n");
    return 0;
}
`,
  cpp: `// C++23 - NovaCoder IDE
#include <iostream>
#include <string>
#include <format>

int main() {
    std::string name = "World";
    std::cout << std::format("Hello, {}! 🚀\\n", name);
    return 0;
}
`,
  java: `// Java 21 - NovaCoder IDE
public class Main {
    public static void main(String[] args) {
        var message = "Hello, World! 🚀";
        System.out.println(message);
        
        // Java 21 pattern matching
        Object obj = 42;
        if (obj instanceof Integer i) {
            System.out.println("Number: " + i);
        }
    }
}
`,
  javascript: `// JavaScript ES2024 - NovaCoder IDE
const greet = (name) => {
  return \`Hello, \${name}! 🚀\`;
};

console.log(greet("World"));
`,
  typescript: `// TypeScript 5.x - NovaCoder IDE
interface Greeter {
  name: string;
  greet(): string;
}

const greeter: Greeter = {
  name: "World",
  greet() {
    return \`Hello, \${this.name}! 🚀\`;
  },
};

console.log(greeter.greet());
`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NovaCoder HTML</title>
</head>
<body>
  <h1>Hello, World! 🚀</h1>
  <p>Built with NovaCoder IDE</p>
</body>
</html>
`,
  css: `/* CSS3 - NovaCoder IDE */
:root {
  --primary: #8b5cf6;
  --secondary: #06b6d4;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
}
`,
  json: `{
  "name": "novacoder-project",
  "version": "1.0.0",
  "description": "Built with NovaCoder IDE 🚀",
  "author": "Neev",
  "license": "MIT"
}
`,
  markdown: `# NovaCoder IDE 🚀

Welcome to **NovaCoder** - the ultimate multi-language IDE!

## Features
- 🎨 Syntax highlighting
- 🌙 Dark/Light/High-contrast themes
- 💾 Save files locally
- 🔗 Share code via link
- ↩️ Undo/Redo support
- ⚙️ Customizable settings

## Supported Languages
- Python 3.12
- C (C17)
- C++ (C++23)
- Java 21
- JavaScript ES2024
- TypeScript 5.x
- And many more!
`,
  rust: `// Rust 1.75 - NovaCoder IDE
fn main() {
    let message = format!("Hello, {}! 🚀", "World");
    println!("{}", message);
}
`,
  sql: `-- SQL - NovaCoder IDE
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO users (name, email) 
VALUES ('Neev', 'neev@novacoder.dev');

SELECT * FROM users ORDER BY created_at DESC;
`,
};

type ModalType = "newFile" | "share" | "openFromLink" | "settings" | null;

export default function IDELayout() {
  const [files, setFiles] = useState<IDEFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const [modal, setModal] = useState<ModalType>(null);
  const [sidebarWidth, setSidebarWidth] = useState(220);
  const [isDragging, setIsDragging] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const [tabSize, setTabSize] = useState(2);
  const [wordWrap, setWordWrap] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeFile = files.find((f) => f.id === activeFileId) || null;

  // Theme colors
  const isDark = theme !== "light";
  const isHighContrast = theme === "high-contrast";
  const bg = isHighContrast ? "#000" : isDark ? "#0d1117" : "#f8fafc";
  const headerBg = isHighContrast ? "#111" : isDark ? "#161b22" : "#fff";
  const border = isHighContrast ? "#fff" : isDark ? "rgba(139,92,246,0.2)" : "#e2e8f0";
  const text = isHighContrast ? "#fff" : isDark ? "#e2e8f0" : "#1e293b";
  const subText = isHighContrast ? "#ccc" : isDark ? "#94a3b8" : "#64748b";
  const tabBg = isHighContrast ? "#222" : isDark ? "#1c2128" : "#f1f5f9";

  // Load files from server on mount
  useEffect(() => {
    fetchFiles();
  }, []);

  // Auto save
  useEffect(() => {
    if (!autoSave || !activeFile || !unsavedChanges) return;
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(() => {
      saveFile(activeFile);
    }, 1500);
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [activeFile?.content, autoSave, unsavedChanges]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (activeFile) saveFile(activeFile);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        setModal("newFile");
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeFile]);

  // Sidebar resize
  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = Math.max(160, Math.min(400, e.clientX));
      setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  const fetchFiles = async () => {
    try {
      const res = await fetch("/api/files");
      if (res.ok) {
        const data: IDEFile[] = await res.json();
        setFiles(data);
        if (data.length > 0 && !activeFileId) {
          setActiveFileId(data[0].id);
        }
      }
    } catch {
      // Offline - try to load from localStorage
      const cached = localStorage.getItem("novacoder-files");
      if (cached) {
        const data = JSON.parse(cached);
        setFiles(data);
        if (data.length > 0) setActiveFileId(data[0].id);
        toast("🔌 Offline mode - using cached files", { style: { background: "#f97316", color: "#fff" } });
      }
    }
  };

  const saveFile = async (file: IDEFile) => {
    try {
      const res = await fetch(`/api/files/${file.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: file.content, name: file.name, language: file.language }),
      });
      if (res.ok) {
        setUnsavedChanges(false);
        // Also cache locally
        localStorage.setItem("novacoder-files", JSON.stringify(files));
        toast.success("Saved!", { duration: 1000, style: { background: isDark ? "#1e1b4b" : "#fff", color: text } });
      }
    } catch {
      // Offline - save to localStorage
      localStorage.setItem("novacoder-files", JSON.stringify(files));
      setUnsavedChanges(false);
      toast("💾 Saved locally (offline)", { style: { background: "#f97316", color: "#fff" } });
    }
  };

  const handleNewFile = async (name: string, language: Language) => {
    const content = LANGUAGE_DEFAULTS[language] || "";
    try {
      const res = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, language, content }),
      });
      if (res.ok) {
        const file: IDEFile = await res.json();
        setFiles((prev) => [file, ...prev]);
        setActiveFileId(file.id);
        setModal(null);
        toast.success(`Created ${name}`, { style: { background: isDark ? "#1e1b4b" : "#fff", color: text } });
      }
    } catch {
      // Offline fallback
      const file: IDEFile = {
        id: `local-${Date.now()}`,
        name,
        language,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setFiles((prev) => [file, ...prev]);
      setActiveFileId(file.id);
      setModal(null);
      toast("📁 Created locally (offline)", { style: { background: "#f97316", color: "#fff" } });
    }
  };

  const handleDeleteFile = async (id: string) => {
    if (!confirm("Delete this file?")) return;
    try {
      await fetch(`/api/files/${id}`, { method: "DELETE" });
    } catch { /* offline */ }
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (activeFileId === id) {
      const remaining = files.filter((f) => f.id !== id);
      setActiveFileId(remaining.length > 0 ? remaining[0].id : null);
    }
    toast.success("File deleted");
  };

  const handleRenameFile = async (id: string, newName: string) => {
    try {
      const res = await fetch(`/api/files/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      if (res.ok) {
        const updated: IDEFile = await res.json();
        setFiles((prev) => prev.map((f) => (f.id === id ? updated : f)));
      }
    } catch {
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name: newName } : f)));
    }
    toast.success("Renamed!");
  };

  const handleContentChange = (value: string) => {
    if (!activeFileId) return;
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFileId ? { ...f, content: value } : f))
    );
    setUnsavedChanges(true);
  };

  const handleShare = async () => {
    if (!activeFile) return;
    if (activeFile.shareId) {
      setModal("share");
      return;
    }
    // Save first, then share
    try {
      const res = await fetch(`/api/files/${activeFile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "share" }),
      });
      if (res.ok) {
        const updated: IDEFile = await res.json();
        setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? updated : f)));
        setModal("share");
      }
    } catch {
      toast.error("Cannot share while offline");
    }
  };

  const handleOpenFromPC = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const content = ev.target?.result as string;
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      const langMap: Record<string, Language> = {
        py: "python", c: "c", cpp: "cpp", cc: "cpp", java: "java",
        js: "javascript", ts: "typescript", html: "html", css: "css",
        json: "json", md: "markdown", rs: "rust", sql: "sql",
      };
      const language = langMap[ext] || "python";
      const name = file.name.replace(/\.[^.]+$/, "");
      await handleNewFile(name, language);
      // Update content of just-created file
      setTimeout(() => {
        setFiles((prev) => {
          const latest = prev[0];
          if (latest) {
            fetch(`/api/files/${latest.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ content }),
            }).catch(() => {});
            return prev.map((f, i) => (i === 0 ? { ...f, content } : f));
          }
          return prev;
        });
      }, 200);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleOpenFromLink = async (shareId: string) => {
    try {
      const res = await fetch(`/api/share/${shareId}`);
      if (res.ok) {
        const file: IDEFile = await res.json();
        // Import as new file
        const newFile = { ...file, id: `imported-${Date.now()}`, shareId: undefined };
        setFiles((prev) => [newFile as IDEFile, ...prev]);
        setActiveFileId(newFile.id);
        setModal(null);
        toast.success("File imported from link!");
      } else {
        toast.error("Share link not found");
      }
    } catch {
      toast.error("Cannot open link while offline");
    }
  };

  const handleSaveToPC = () => {
    if (!activeFile) return;
    const exts: Record<Language, string> = {
      python: ".py", c: ".c", cpp: ".cpp", java: ".java",
      javascript: ".js", typescript: ".ts", html: ".html",
      css: ".css", json: ".json", markdown: ".md", rust: ".rs", sql: ".sql",
    };
    const ext = exts[activeFile.language] || ".txt";
    const blob = new Blob([activeFile.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeFile.name}${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("File downloaded!");
  };

  const handleCopyCode = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Copied to clipboard!");
  };

  const handleRunCode = () => {
    setTerminalOpen(true);
    setTerminalOutput(["[NovaCoder Terminal]", "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", ""]);

    // Simulate code analysis
    if (!activeFile) return;
    const lang = activeFile.language;
    const lines = activeFile.content.split("\n").length;

    setTimeout(() => {
      setTerminalOutput((prev) => [
        ...prev,
        `📁 File: ${activeFile.name}`,
        `🌐 Language: ${lang}`,
        `📝 Lines: ${lines}`,
        "",
        "ℹ️  NovaCoder is a browser-based IDE.",
        "    To run code, copy it and use an online runner:",
        "",
        lang === "python" ? "    → https://python.org/shell" :
        lang === "java" ? "    → https://dev.java/playground" :
        (lang === "c" || lang === "cpp") ? "    → https://godbolt.org" :
        lang === "javascript" ? "    → Open DevTools Console (F12)" :
        "    → Use the appropriate online runner",
        "",
        "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
        "✅ Analysis complete",
      ]);
    }, 500);
  };

  const themeOptions: { value: Theme; icon: React.ReactNode; label: string }[] = [
    { value: "dark", icon: <Moon size={14} />, label: "Dark" },
    { value: "light", icon: <Sun size={14} />, label: "Light" },
    { value: "high-contrast", icon: <Contrast size={14} />, label: "High Contrast" },
  ];

  const LANGUAGES_LIST: { value: Language; label: string }[] = [
    { value: "python", label: "🐍 Python 3.12" },
    { value: "c", label: "©️ C17" },
    { value: "cpp", label: "⚡ C++23" },
    { value: "java", label: "☕ Java 21" },
    { value: "javascript", label: "🟨 JavaScript" },
    { value: "typescript", label: "🔷 TypeScript" },
    { value: "html", label: "🌐 HTML5" },
    { value: "css", label: "🎨 CSS3" },
    { value: "json", label: "📋 JSON" },
    { value: "markdown", label: "📝 Markdown" },
    { value: "rust", label: "🦀 Rust" },
    { value: "sql", label: "🗄️ SQL" },
  ];

  const handleLanguageChange = async (lang: Language) => {
    if (!activeFile) return;
    const updated = { ...activeFile, language: lang };
    setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? updated : f)));
    try {
      await fetch(`/api/files/${activeFile.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: lang }),
      });
    } catch { /* offline */ }
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: bg, color: text, fontFamily: "system-ui, sans-serif", overflow: "hidden" }}>
      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" style={{ display: "none" }} onChange={handleFileInputChange}
        accept=".py,.c,.cpp,.cc,.java,.js,.ts,.html,.css,.json,.md,.rs,.sql,.txt" />

      {/* Top Header */}
      <header style={{
        height: 52,
        background: headerBg,
        borderBottom: `1px solid ${border}`,
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 12,
        flexShrink: 0,
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 8 }}>
          <div style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}>
            <Zap size={16} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 15, background: "linear-gradient(135deg, #a78bfa, #67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            NovaCoder
          </span>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 24, background: border }} />

        {/* File Name & Language */}
        {activeFile && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FileCode2 size={14} color={subText} />
              <span style={{ fontSize: 13, color: text, fontFamily: "monospace" }}>
                {activeFile.name}
                {unsavedChanges && <span style={{ color: "#f97316", marginLeft: 4 }}>●</span>}
              </span>
            </div>

            {/* Language selector */}
            <div style={{ position: "relative" }}>
              <select
                value={activeFile.language}
                onChange={(e) => handleLanguageChange(e.target.value as Language)}
                style={{
                  background: isDark ? "rgba(139,92,246,0.1)" : "#f1f5f9",
                  border: `1px solid ${border}`,
                  borderRadius: 6,
                  padding: "3px 24px 3px 8px",
                  color: text,
                  fontSize: 12,
                  cursor: "pointer",
                  outline: "none",
                  appearance: "none",
                  fontFamily: "monospace",
                }}
              >
                {LANGUAGES_LIST.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
              <ChevronDown size={10} style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: subText }} />
            </div>
          </>
        )}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Action buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {/* Undo */}
          <HeaderButton icon={<Undo2 size={15} />} title="Undo (Ctrl+Z)" isDark={isDark} border={border}
            onClick={() => { const el = document.querySelector('.cm-editor') as HTMLElement; el?.focus(); document.execCommand('undo'); }} />
          {/* Redo */}
          <HeaderButton icon={<Redo2 size={15} />} title="Redo (Ctrl+Y)" isDark={isDark} border={border}
            onClick={() => { const el = document.querySelector('.cm-editor') as HTMLElement; el?.focus(); document.execCommand('redo'); }} />

          <div style={{ width: 1, height: 20, background: border }} />

          {/* Search */}
          <HeaderButton icon={<Search size={15} />} title="Search (Ctrl+F)" isDark={isDark} border={border}
            onClick={() => setSearchOpen((v) => !v)} active={searchOpen} />

          {/* Copy */}
          <HeaderButton icon={copied ? <Check size={15} /> : <Copy size={15} />} title="Copy Code" isDark={isDark} border={border}
            onClick={handleCopyCode} active={copied} />

          {/* Run */}
          <button
            onClick={handleRunCode}
            title="Run / Analyze"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 6,
              border: "none",
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              color: "white",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <Play size={13} fill="white" />
            Run
          </button>

          {/* Save */}
          <button
            onClick={() => activeFile && saveFile(activeFile)}
            title="Save (Ctrl+S)"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 6,
              border: `1px solid ${border}`,
              background: isDark ? "rgba(139,92,246,0.1)" : "#f1f5f9",
              color: text,
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <Save size={13} />
            Save
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            title="Share file"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 6,
              border: "none",
              background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
              color: "white",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <Share2 size={13} />
            Share
          </button>

          <div style={{ width: 1, height: 20, background: border }} />

          {/* Theme toggle */}
          <div style={{ display: "flex", borderRadius: 6, overflow: "hidden", border: `1px solid ${border}` }}>
            {themeOptions.map((t) => (
              <button
                key={t.value}
                title={t.label}
                onClick={() => setTheme(t.value)}
                style={{
                  padding: "5px 8px",
                  border: "none",
                  borderRight: `1px solid ${border}`,
                  background: theme === t.value ? "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(6,182,212,0.2))" : "transparent",
                  color: theme === t.value ? "#a78bfa" : subText,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  transition: "all 0.15s",
                }}
              >
                {t.icon}
              </button>
            ))}
          </div>

          {/* Settings */}
          <HeaderButton icon={<Settings size={15} />} title="Settings" isDark={isDark} border={border}
            onClick={() => setModal("settings")} />
        </div>
      </header>

      {/* Search bar */}
      {searchOpen && (
        <div style={{
          background: headerBg,
          borderBottom: `1px solid ${border}`,
          padding: "8px 16px",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <Search size={14} color={subText} />
          <input
            autoFocus
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search in file..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: text,
              fontSize: 13,
              fontFamily: "monospace",
            }}
          />
          {searchTerm && activeFile && (
            <span style={{ color: subText, fontSize: 11 }}>
              {(activeFile.content.match(new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length} results
            </span>
          )}
          <button onClick={() => setSearchOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: subText }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main content area */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{ width: sidebarWidth, flexShrink: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <FileSidebar
            files={files}
            activeFileId={activeFileId}
            theme={theme}
            onSelectFile={(f) => setActiveFileId(f.id)}
            onNewFile={() => setModal("newFile")}
            onDeleteFile={handleDeleteFile}
            onRenameFile={handleRenameFile}
            onOpenFromPC={handleOpenFromPC}
            onOpenFromLink={() => setModal("openFromLink")}
            onSaveToPC={handleSaveToPC}
          />
        </div>

        {/* Resize handle */}
        <div
          onMouseDown={() => setIsDragging(true)}
          style={{
            width: 4,
            cursor: "col-resize",
            background: isDragging ? "#8b5cf6" : "transparent",
            transition: "background 0.15s",
            flexShrink: 0,
            zIndex: 5,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(139,92,246,0.4)")}
          onMouseLeave={(e) => { if (!isDragging) e.currentTarget.style.background = "transparent"; }}
        />

        {/* Editor area */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {activeFile ? (
            <>
              {/* Tab bar */}
              <div style={{
                height: 36,
                background: tabBg,
                borderBottom: `1px solid ${border}`,
                display: "flex",
                alignItems: "flex-end",
                paddingLeft: 8,
                overflowX: "auto",
                flexShrink: 0,
              }}>
                {files.slice(0, 8).map((file) => (
                  <div
                    key={file.id}
                    onClick={() => setActiveFileId(file.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 12px 0",
                      cursor: "pointer",
                      borderTop: `2px solid ${file.id === activeFileId ? "#8b5cf6" : "transparent"}`,
                      background: file.id === activeFileId ? bg : "transparent",
                      borderRadius: "6px 6px 0 0",
                      fontSize: 12,
                      color: file.id === activeFileId ? text : subText,
                      whiteSpace: "nowrap",
                      maxWidth: 140,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      fontFamily: "monospace",
                      minWidth: 0,
                    }}
                  >
                    <span style={{ fontSize: 11, flexShrink: 0 }}>
                      {file.language === "python" ? "🐍" : file.language === "cpp" ? "⚡" : file.language === "java" ? "☕" : file.language === "c" ? "©️" : "📄"}
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{file.name}</span>
                    {file.id === activeFileId && unsavedChanges && <span style={{ color: "#f97316", fontSize: 8 }}>●</span>}
                  </div>
                ))}
              </div>

              {/* Editor */}
              <div style={{ flex: 1, overflow: "hidden" }}>
                <CodeEditor
                  value={activeFile.content}
                  language={activeFile.language}
                  theme={theme}
                  fontSize={fontSize}
                  tabSize={tabSize}
                  wordWrap={wordWrap}
                  onChange={handleContentChange}
                />
              </div>

              {/* Terminal panel */}
              {terminalOpen && (
                <div style={{
                  height: 220,
                  background: isHighContrast ? "#000" : "#0d1117",
                  borderTop: `1px solid ${border}`,
                  display: "flex",
                  flexDirection: "column",
                  flexShrink: 0,
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 12px",
                    borderBottom: "1px solid rgba(139,92,246,0.2)",
                    background: "rgba(139,92,246,0.08)",
                  }}>
                    <Terminal size={13} color="#a78bfa" />
                    <span style={{ color: "#a78bfa", fontSize: 12, fontWeight: 600 }}>Terminal</span>
                    <div style={{ flex: 1 }} />
                    <button onClick={() => setTerminalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}>
                      <X size={13} />
                    </button>
                  </div>
                  <div style={{
                    flex: 1,
                    overflow: "auto",
                    padding: "12px 16px",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 12,
                    color: "#e2e8f0",
                  }}>
                    {terminalOutput.map((line, i) => (
                      <div key={i} style={{ lineHeight: 1.6, color: line.startsWith("✅") ? "#22c55e" : line.startsWith("ℹ️") || line.startsWith("    →") ? "#06b6d4" : line.startsWith("📁") || line.startsWith("🌐") || line.startsWith("📝") ? "#a78bfa" : "#e2e8f0" }}>
                        {line || "\u00A0"}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Empty state */
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
              <div style={{
                width: 80,
                height: 80,
                borderRadius: 20,
                background: "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(6,182,212,0.1))",
                border: "1px solid rgba(139,92,246,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
              }}>
                ⚡
              </div>
              <div style={{ textAlign: "center" }}>
                <h2 style={{ color: text, fontWeight: 700, fontSize: 20, margin: "0 0 8px" }}>Welcome to NovaCoder</h2>
                <p style={{ color: subText, fontSize: 14, margin: "0 0 20px" }}>Create a new file or open an existing one to start coding</p>
                <button
                  onClick={() => setModal("newFile")}
                  style={{
                    padding: "10px 24px",
                    borderRadius: 8,
                    border: "none",
                    background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
                    color: "white",
                    cursor: "pointer",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  + New File
                </button>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", maxWidth: 400 }}>
                {["Python", "C", "C++", "Java", "JavaScript", "TypeScript"].map((lang) => (
                  <span key={lang} style={{ padding: "4px 12px", borderRadius: 16, fontSize: 12, border: `1px solid ${border}`, color: subText }}>
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div style={{
        height: 24,
        background: "linear-gradient(90deg, #8b5cf6, #06b6d4)",
        display: "flex",
        alignItems: "center",
        padding: "0 12px",
        gap: 12,
        flexShrink: 0,
      }}>
        <span style={{ color: "rgba(255,255,255,0.9)", fontSize: 11, fontFamily: "monospace" }}>
          ⚡ NovaCoder IDE
        </span>
        {activeFile && (
          <>
            <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 11 }}>|</span>
            <span style={{ color: "rgba(255,255,255,0.9)", fontSize: 11, fontFamily: "monospace" }}>
              {activeFile.language}
            </span>
            <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 11 }}>|</span>
            <span style={{ color: "rgba(255,255,255,0.9)", fontSize: 11, fontFamily: "monospace" }}>
              {activeFile.content.split("\n").length} lines
            </span>
            <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 11 }}>|</span>
            <span style={{ color: "rgba(255,255,255,0.9)", fontSize: 11, fontFamily: "monospace" }}>
              {activeFile.content.length} chars
            </span>
          </>
        )}
        <div style={{ flex: 1 }} />
        <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, fontFamily: "monospace" }}>
          UTF-8 · LF · made with ❤️ by Neev
        </span>
      </div>

      {/* Modals */}
      {modal === "newFile" && (
        <NewFileModal isDark={isDark} onClose={() => setModal(null)} onConfirm={handleNewFile} />
      )}
      {modal === "share" && activeFile && (
        <ShareModal
          isDark={isDark}
          onClose={() => setModal(null)}
          shareId={activeFile.shareId || null}
          fileName={activeFile.name}
          onCreateShare={handleShare}
        />
      )}
      {modal === "openFromLink" && (
        <OpenFromLinkModal isDark={isDark} onClose={() => setModal(null)} onOpen={handleOpenFromLink} />
      )}
      {modal === "settings" && (
        <SettingsModal
          isDark={isDark}
          onClose={() => setModal(null)}
          fontSize={fontSize}
          tabSize={tabSize}
          wordWrap={wordWrap}
          autoSave={autoSave}
          onFontSizeChange={setFontSize}
          onTabSizeChange={setTabSize}
          onWordWrapChange={setWordWrap}
          onAutoSaveChange={setAutoSave}
        />
      )}
    </div>
  );
}

function HeaderButton({
  icon, title, isDark, border, onClick, active = false,
}: {
  icon: React.ReactNode;
  title: string;
  isDark: boolean;
  border: string;
  onClick: () => void;
  active?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: "5px 8px",
        borderRadius: 6,
        border: `1px solid ${active || hovered ? "rgba(139,92,246,0.4)" : border}`,
        background: active ? "rgba(139,92,246,0.2)" : hovered ? "rgba(139,92,246,0.1)" : "transparent",
        color: active ? "#a78bfa" : isDark ? "#94a3b8" : "#64748b",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        transition: "all 0.15s",
      }}
    >
      {icon}
    </button>
  );
}
