"use client";

import { useState } from "react";
import { X, Link2, Copy, Check, FileCode2 } from "lucide-react";
import { Language } from "@/types/ide";

const LANGUAGES: { value: Language; label: string; icon: string }[] = [
  { value: "python", label: "Python 3.12", icon: "🐍" },
  { value: "c", label: "C (C17)", icon: "©️" },
  { value: "cpp", label: "C++ (C++23)", icon: "⚡" },
  { value: "java", label: "Java 21", icon: "☕" },
  { value: "javascript", label: "JavaScript ES2024", icon: "🟨" },
  { value: "typescript", label: "TypeScript 5.x", icon: "🔷" },
  { value: "html", label: "HTML5", icon: "🌐" },
  { value: "css", label: "CSS3", icon: "🎨" },
  { value: "json", label: "JSON", icon: "📋" },
  { value: "markdown", label: "Markdown", icon: "📝" },
  { value: "rust", label: "Rust 1.75", icon: "🦀" },
  { value: "sql", label: "SQL", icon: "🗄️" },
];

interface ModalProps {
  isDark: boolean;
  onClose: () => void;
}

interface NewFileModalProps extends ModalProps {
  onConfirm: (name: string, language: Language) => void;
}

export function NewFileModal({ isDark, onClose, onConfirm }: NewFileModalProps) {
  const [name, setName] = useState("untitled");
  const [lang, setLang] = useState<Language>("python");

  const bg = isDark ? "#1a1a2e" : "#fff";
  const border = isDark ? "rgba(139,92,246,0.3)" : "#e2e8f0";
  const text = isDark ? "#e2e8f0" : "#1e293b";
  const inputBg = isDark ? "#0d0d1a" : "#f8fafc";

  return (
    <ModalWrapper isDark={isDark} onClose={onClose}>
      <div style={{ background: bg, borderRadius: 12, padding: 28, width: 420, border: `1px solid ${border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FileCode2 size={16} color="white" />
            </div>
            <h2 style={{ color: text, fontWeight: 700, fontSize: 16, margin: 0 }}>New File</h2>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: text }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ color: text, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>File Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") onConfirm(name, lang); }}
            style={{
              width: "100%",
              background: inputBg,
              border: `1px solid ${border}`,
              borderRadius: 8,
              padding: "8px 12px",
              color: text,
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
              fontFamily: "monospace",
            }}
            autoFocus
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ color: text, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>Language</label>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Language)}
            style={{
              width: "100%",
              background: inputBg,
              border: `1px solid ${border}`,
              borderRadius: 8,
              padding: "8px 12px",
              color: text,
              fontSize: 14,
              outline: "none",
              cursor: "pointer",
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.icon} {l.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${border}`, background: "transparent", color: text, cursor: "pointer", fontSize: 13 }}>
            Cancel
          </button>
          <button
            onClick={() => onConfirm(name, lang)}
            style={{
              padding: "8px 20px",
              borderRadius: 8,
              border: "none",
              background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
              color: "white",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Create File
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

interface ShareModalProps extends ModalProps {
  shareId: string | null;
  fileName: string;
  onCreateShare: () => void;
}

export function ShareModal({ isDark, onClose, shareId, fileName, onCreateShare }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const bg = isDark ? "#1a1a2e" : "#fff";
  const border = isDark ? "rgba(139,92,246,0.3)" : "#e2e8f0";
  const text = isDark ? "#e2e8f0" : "#1e293b";
  const subText = isDark ? "#94a3b8" : "#64748b";
  const inputBg = isDark ? "#0d0d1a" : "#f8fafc";

  const shareUrl = shareId ? `${typeof window !== "undefined" ? window.location.origin : ""}/share/${shareId}` : "";

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ModalWrapper isDark={isDark} onClose={onClose}>
      <div style={{ background: bg, borderRadius: 12, padding: 28, width: 460, border: `1px solid ${border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #06b6d4, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Link2 size={16} color="white" />
            </div>
            <h2 style={{ color: text, fontWeight: 700, fontSize: 16, margin: 0 }}>Share File</h2>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: text }}>
            <X size={18} />
          </button>
        </div>

        <p style={{ color: subText, fontSize: 13, marginBottom: 20 }}>
          Share <strong style={{ color: text }}>{fileName}</strong> with anyone via a unique link.
        </p>

        {shareId ? (
          <div>
            <label style={{ color: text, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>Share Link</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                readOnly
                value={shareUrl}
                style={{
                  flex: 1,
                  background: inputBg,
                  border: `1px solid ${border}`,
                  borderRadius: 8,
                  padding: "8px 12px",
                  color: text,
                  fontSize: 13,
                  outline: "none",
                  fontFamily: "monospace",
                }}
              />
              <button
                onClick={handleCopy}
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: copied ? "#22c55e" : "linear-gradient(135deg, #8b5cf6, #06b6d4)",
                  color: "white",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  transition: "background 0.2s",
                }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <p style={{ color: subText, fontSize: 11, marginTop: 8 }}>Anyone with this link can view the code.</p>
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div style={{ marginBottom: 16, fontSize: 48 }}>🔗</div>
            <p style={{ color: subText, fontSize: 13, marginBottom: 16 }}>
              Generate a unique share link to let anyone view this file.
            </p>
            <button
              onClick={onCreateShare}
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
              Generate Share Link
            </button>
          </div>
        )}
      </div>
    </ModalWrapper>
  );
}

interface OpenFromLinkModalProps extends ModalProps {
  onOpen: (shareId: string) => void;
}

export function OpenFromLinkModal({ isDark, onClose, onOpen }: OpenFromLinkModalProps) {
  const [url, setUrl] = useState("");
  const bg = isDark ? "#1a1a2e" : "#fff";
  const border = isDark ? "rgba(139,92,246,0.3)" : "#e2e8f0";
  const text = isDark ? "#e2e8f0" : "#1e293b";
  const inputBg = isDark ? "#0d0d1a" : "#f8fafc";

  const handleOpen = () => {
    // Extract shareId from URL or use raw value
    const parts = url.trim().split("/");
    const shareId = parts[parts.length - 1];
    if (shareId) onOpen(shareId);
  };

  return (
    <ModalWrapper isDark={isDark} onClose={onClose}>
      <div style={{ background: bg, borderRadius: 12, padding: 28, width: 440, border: `1px solid ${border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ color: text, fontWeight: 700, fontSize: 16, margin: 0 }}>Open from Link</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: text }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ color: text, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>Share URL or ID</label>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste share URL or ID..."
            onKeyDown={(e) => { if (e.key === "Enter") handleOpen(); }}
            style={{
              width: "100%",
              background: inputBg,
              border: `1px solid ${border}`,
              borderRadius: 8,
              padding: "8px 12px",
              color: text,
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
              fontFamily: "monospace",
            }}
            autoFocus
          />
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${border}`, background: "transparent", color: text, cursor: "pointer", fontSize: 13 }}>
            Cancel
          </button>
          <button
            onClick={handleOpen}
            style={{
              padding: "8px 20px",
              borderRadius: 8,
              border: "none",
              background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
              color: "white",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Open File
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

interface SettingsModalProps extends ModalProps {
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  autoSave: boolean;
  onFontSizeChange: (v: number) => void;
  onTabSizeChange: (v: number) => void;
  onWordWrapChange: (v: boolean) => void;
  onAutoSaveChange: (v: boolean) => void;
}

export function SettingsModal({
  isDark,
  onClose,
  fontSize,
  tabSize,
  wordWrap,
  autoSave,
  onFontSizeChange,
  onTabSizeChange,
  onWordWrapChange,
  onAutoSaveChange,
}: SettingsModalProps) {
  const bg = isDark ? "#1a1a2e" : "#fff";
  const border = isDark ? "rgba(139,92,246,0.3)" : "#e2e8f0";
  const text = isDark ? "#e2e8f0" : "#1e293b";
  const subText = isDark ? "#94a3b8" : "#64748b";
  const inputBg = isDark ? "#0d0d1a" : "#f8fafc";

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        border: "none",
        background: checked ? "linear-gradient(135deg, #8b5cf6, #06b6d4)" : (isDark ? "#374151" : "#cbd5e1"),
        cursor: "pointer",
        position: "relative",
        transition: "background 0.2s",
        flexShrink: 0,
      }}
    >
      <div style={{
        position: "absolute",
        top: 2,
        left: checked ? 22 : 2,
        width: 20,
        height: 20,
        borderRadius: "50%",
        background: "white",
        transition: "left 0.2s",
      }} />
    </button>
  );

  return (
    <ModalWrapper isDark={isDark} onClose={onClose}>
      <div style={{ background: bg, borderRadius: 12, padding: 28, width: 420, border: `1px solid ${border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ color: text, fontWeight: 700, fontSize: 16, margin: 0 }}>⚙️ Editor Settings</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: text }}>
            <X size={18} />
          </button>
        </div>

        {[
          {
            label: "Font Size",
            desc: "Editor font size in pixels",
            control: (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={() => onFontSizeChange(Math.max(10, fontSize - 1))}
                  style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid ${border}`, background: inputBg, color: text, cursor: "pointer", fontSize: 16 }}>-</button>
                <span style={{ color: text, minWidth: 28, textAlign: "center", fontFamily: "monospace" }}>{fontSize}</span>
                <button onClick={() => onFontSizeChange(Math.min(28, fontSize + 1))}
                  style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid ${border}`, background: inputBg, color: text, cursor: "pointer", fontSize: 16 }}>+</button>
              </div>
            ),
          },
          {
            label: "Tab Size",
            desc: "Number of spaces per tab",
            control: (
              <select
                value={tabSize}
                onChange={(e) => onTabSizeChange(Number(e.target.value))}
                style={{ background: inputBg, border: `1px solid ${border}`, borderRadius: 6, padding: "4px 8px", color: text, fontSize: 13, cursor: "pointer" }}
              >
                {[2, 4, 8].map((s) => <option key={s} value={s}>{s} spaces</option>)}
              </select>
            ),
          },
          {
            label: "Word Wrap",
            desc: "Wrap long lines",
            control: <Toggle checked={wordWrap} onChange={onWordWrapChange} />,
          },
          {
            label: "Auto Save",
            desc: "Save automatically after changes",
            control: <Toggle checked={autoSave} onChange={onAutoSaveChange} />,
          },
        ].map((item) => (
          <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${border}` }}>
            <div>
              <div style={{ color: text, fontSize: 13, fontWeight: 600 }}>{item.label}</div>
              <div style={{ color: subText, fontSize: 11 }}>{item.desc}</div>
            </div>
            {item.control}
          </div>
        ))}

        <div style={{ marginTop: 20, textAlign: "right" }}>
          <button onClick={onClose} style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
            Done
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

function ModalWrapper({ children, isDark, onClose }: { children: React.ReactNode; isDark: boolean; onClose: () => void }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9998,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
