"use client";

import { useState, useRef, useEffect } from "react";
import {
  FolderOpen,
  Plus,
  Upload,
  Link2,
  FileCode2,
  Trash2,
  Edit3,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  HardDrive,
} from "lucide-react";
import { IDEFile, Language } from "@/types/ide";

const LANG_COLORS: Record<Language, string> = {
  python: "#3b82f6",
  c: "#94a3b8",
  cpp: "#06b6d4",
  java: "#f97316",
  javascript: "#eab308",
  typescript: "#60a5fa",
  html: "#f87171",
  css: "#a78bfa",
  json: "#34d399",
  markdown: "#94a3b8",
  rust: "#fb923c",
  sql: "#f472b6",
};

const LANG_ICON: Record<Language, string> = {
  python: "🐍",
  c: "©️",
  cpp: "⚡",
  java: "☕",
  javascript: "🟨",
  typescript: "🔷",
  html: "🌐",
  css: "🎨",
  json: "📋",
  markdown: "📝",
  rust: "🦀",
  sql: "🗄️",
};

interface FileSidebarProps {
  files: IDEFile[];
  activeFileId: string | null;
  theme: string;
  onSelectFile: (file: IDEFile) => void;
  onNewFile: () => void;
  onDeleteFile: (id: string) => void;
  onRenameFile: (id: string, newName: string) => void;
  onOpenFromPC: () => void;
  onOpenFromLink: () => void;
  onSaveToPC: () => void;
}

export default function FileSidebar({
  files,
  activeFileId,
  theme,
  onSelectFile,
  onNewFile,
  onDeleteFile,
  onRenameFile,
  onOpenFromPC,
  onOpenFromLink,
  onSaveToPC,
}: FileSidebarProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [contextMenu, setContextMenu] = useState<{ fileId: string; x: number; y: number } | null>(null);
  const [filesOpen, setFilesOpen] = useState(true);
  const renameRef = useRef<HTMLInputElement>(null);

  const isDark = theme !== "light";
  const isHighContrast = theme === "high-contrast";

  const bg = isHighContrast ? "#000" : isDark ? "#0f0f1a" : "#f8fafc";
  const border = isHighContrast ? "#fff" : isDark ? "rgba(139,92,246,0.2)" : "#e2e8f0";
  const text = isHighContrast ? "#fff" : isDark ? "#e2e8f0" : "#1e293b";
  const subText = isHighContrast ? "#ccc" : isDark ? "#94a3b8" : "#64748b";
  const hoverBg = isHighContrast ? "#222" : isDark ? "rgba(139,92,246,0.1)" : "#f1f5f9";
  const activeBg = isHighContrast ? "#8b5cf6" : isDark ? "rgba(139,92,246,0.2)" : "#ede9fe";

  useEffect(() => {
    if (renamingId && renameRef.current) {
      renameRef.current.focus();
      renameRef.current.select();
    }
  }, [renamingId]);

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  const startRename = (file: IDEFile) => {
    setRenamingId(file.id);
    setRenameValue(file.name);
    setContextMenu(null);
  };

  const commitRename = () => {
    if (renamingId && renameValue.trim()) {
      onRenameFile(renamingId, renameValue.trim());
    }
    setRenamingId(null);
  };

  const getFileExtension = (file: IDEFile) => {
    const exts: Record<Language, string> = {
      python: ".py",
      c: ".c",
      cpp: ".cpp",
      java: ".java",
      javascript: ".js",
      typescript: ".ts",
      html: ".html",
      css: ".css",
      json: ".json",
      markdown: ".md",
      rust: ".rs",
      sql: ".sql",
    };
    return exts[file.language] || "";
  };

  return (
    <div
      className="flex flex-col h-full select-none"
      style={{
        background: bg,
        borderRight: `1px solid ${border}`,
        width: "100%",
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px 12px 8px",
          borderBottom: `1px solid ${border}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: 6,
            background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FileCode2 size={14} color="white" />
        </div>
        <span style={{ color: text, fontWeight: 700, fontSize: 13 }}>Explorer</span>
      </div>

      {/* Action buttons */}
      <div style={{ padding: "8px 8px 4px", display: "flex", flexDirection: "column", gap: 4 }}>
        <button
          onClick={onNewFile}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 10px",
            borderRadius: 6,
            border: "1px solid rgba(139,92,246,0.4)",
            background: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(6,182,212,0.1))",
            color: "#a78bfa",
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 600,
            width: "100%",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(6,182,212,0.2))")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(6,182,212,0.1))")}
        >
          <Plus size={14} />
          New File
        </button>
        <button
          onClick={onOpenFromPC}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 10px",
            borderRadius: 6,
            border: `1px solid ${border}`,
            background: "transparent",
            color: subText,
            cursor: "pointer",
            fontSize: 12,
            width: "100%",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = text; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = subText; }}
        >
          <Upload size={14} />
          Open from PC
        </button>
        <button
          onClick={onOpenFromLink}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 10px",
            borderRadius: 6,
            border: `1px solid ${border}`,
            background: "transparent",
            color: subText,
            cursor: "pointer",
            fontSize: 12,
            width: "100%",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = text; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = subText; }}
        >
          <Link2 size={14} />
          Open from Link
        </button>
        <button
          onClick={onSaveToPC}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 10px",
            borderRadius: 6,
            border: `1px solid ${border}`,
            background: "transparent",
            color: subText,
            cursor: "pointer",
            fontSize: 12,
            width: "100%",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = text; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = subText; }}
        >
          <HardDrive size={14} />
          Save File
        </button>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: border, margin: "4px 0" }} />

      {/* Files list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 0" }}>
        <button
          onClick={() => setFilesOpen(!filesOpen)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "4px 12px",
            width: "100%",
            background: "transparent",
            border: "none",
            color: subText,
            cursor: "pointer",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {filesOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          Files ({files.length})
        </button>

        {filesOpen && (
          <div>
            {files.length === 0 && (
              <div style={{ padding: "12px 16px", color: subText, fontSize: 12, textAlign: "center" }}>
                No files yet.
                <br />
                Create one to start!
              </div>
            )}
            {files.map((file) => (
              <div
                key={file.id}
                style={{ position: "relative" }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ fileId: file.id, x: e.clientX, y: e.clientY });
                }}
              >
                {renamingId === file.id ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "2px 8px 2px 28px",
                    }}
                  >
                    <input
                      ref={renameRef}
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename();
                        if (e.key === "Escape") setRenamingId(null);
                      }}
                      style={{
                        flex: 1,
                        background: isDark ? "#1e1b4b" : "#f1f5f9",
                        border: "1px solid #8b5cf6",
                        borderRadius: 4,
                        color: text,
                        fontSize: 12,
                        padding: "2px 6px",
                        outline: "none",
                      }}
                    />
                    <button onClick={commitRename} style={{ background: "none", border: "none", cursor: "pointer", color: "#22c55e" }}>
                      <Check size={12} />
                    </button>
                    <button onClick={() => setRenamingId(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444" }}>
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => onSelectFile(file)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "5px 8px 5px 24px",
                      width: "100%",
                      background: file.id === activeFileId ? activeBg : "transparent",
                      border: "none",
                      borderLeft: file.id === activeFileId ? "2px solid #8b5cf6" : "2px solid transparent",
                      cursor: "pointer",
                      transition: "all 0.1s",
                      textAlign: "left",
                    }}
                    onMouseEnter={(e) => {
                      if (file.id !== activeFileId) e.currentTarget.style.background = hoverBg;
                    }}
                    onMouseLeave={(e) => {
                      if (file.id !== activeFileId) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span style={{ fontSize: 14, flexShrink: 0 }}>{LANG_ICON[file.language]}</span>
                    <div style={{ flex: 1, overflow: "hidden" }}>
                      <div
                        style={{
                          fontSize: 12,
                          color: file.id === activeFileId ? "#a78bfa" : text,
                          fontWeight: file.id === activeFileId ? 600 : 400,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {file.name}{getFileExtension(file)}
                      </div>
                      <div style={{ fontSize: 10, color: subText, display: "flex", alignItems: "center", gap: 4 }}>
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: LANG_COLORS[file.language],
                            display: "inline-block",
                          }}
                        />
                        {file.language}
                        {file.shareId && (
                          <span style={{ color: "#06b6d4" }}>
                            <Link2 size={8} />
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 2, opacity: 0 }}
                      className="file-actions"
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; }}
                    >
                      <span
                        onClick={(e) => { e.stopPropagation(); startRename(file); }}
                        style={{ cursor: "pointer", color: subText, padding: 2 }}
                      >
                        <Edit3 size={11} />
                      </span>
                      <span
                        onClick={(e) => { e.stopPropagation(); onDeleteFile(file.id); }}
                        style={{ cursor: "pointer", color: "#ef4444", padding: 2 }}
                      >
                        <Trash2 size={11} />
                      </span>
                    </div>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <div
          style={{
            position: "fixed",
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 9999,
            background: isDark ? "#1e1b4b" : "#fff",
            border: `1px solid ${border}`,
            borderRadius: 8,
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            minWidth: 160,
            overflow: "hidden",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {[
            { label: "Rename", icon: <Edit3 size={13} />, action: () => { const f = files.find(f => f.id === contextMenu.fileId); if (f) startRename(f); } },
            { label: "Delete", icon: <Trash2 size={13} />, action: () => { onDeleteFile(contextMenu.fileId); setContextMenu(null); }, danger: true },
          ].map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 14px",
                width: "100%",
                background: "transparent",
                border: "none",
                color: item.danger ? "#ef4444" : text,
                cursor: "pointer",
                fontSize: 13,
                textAlign: "left",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = hoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}

      <style>{`
        button:hover .file-actions { opacity: 1 !important; }
      `}</style>
    </div>
  );
}
