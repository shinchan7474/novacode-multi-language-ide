"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const [phase, setPhase] = useState<"enter" | "show" | "exit">("enter");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("show"), 100);
    const t2 = setTimeout(() => setPhase("exit"), 1800);
    const t3 = setTimeout(() => onFinish(), 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onFinish]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: "linear-gradient(135deg, #0a0014 0%, #0d001a 40%, #000a20 100%)",
        opacity: phase === "exit" ? 0 : 1,
        transition: phase === "exit" ? "opacity 0.6s ease-in-out" : "none",
      }}
    >
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full"
          style={{
            width: 400,
            height: 400,
            top: "10%",
            left: "20%",
            background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
            animation: "pulseOrb 3s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 300,
            height: 300,
            bottom: "15%",
            right: "25%",
            background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)",
            animation: "pulseOrb 3s ease-in-out infinite 1s",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 200,
            height: 200,
            top: "50%",
            right: "10%",
            background: "radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)",
            animation: "pulseOrb 3s ease-in-out infinite 0.5s",
          }}
        />
      </div>

      {/* Grid lines overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(rgba(139,92,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Main content */}
      <div
        style={{
          transform: phase === "enter" ? "scale(0.6) translateY(30px)" : phase === "exit" ? "scale(1.05) translateY(-10px)" : "scale(1) translateY(0)",
          opacity: phase === "enter" ? 0 : phase === "exit" ? 0 : 1,
          transition: "transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s ease",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Logo */}
        <div className="relative">
          {/* Glow ring */}
          <div
            style={{
              position: "absolute",
              inset: -16,
              borderRadius: "50%",
              background: "conic-gradient(from 0deg, #8b5cf6, #06b6d4, #ec4899, #8b5cf6)",
              animation: "spinGlow 3s linear infinite",
              opacity: 0.7,
              filter: "blur(8px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: -8,
              borderRadius: "50%",
              background: "conic-gradient(from 0deg, #8b5cf6, #06b6d4, #ec4899, #8b5cf6)",
              animation: "spinGlow 3s linear infinite",
              opacity: 0.4,
            }}
          />
          <div
            style={{
              position: "relative",
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #1a0030 0%, #0a0820 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              border: "2px solid rgba(139,92,246,0.5)",
            }}
          >
            <Image
              src="/novacoder-logo.png"
              alt="NovaCoder Logo"
              width={100}
              height={100}
              style={{ borderRadius: "50%", objectFit: "cover" }}
            />
          </div>
        </div>

        {/* App name */}
        <div style={{ textAlign: "center" }}>
          <h1
            style={{
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #c084fc 0%, #818cf8 40%, #06b6d4 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              fontFamily: "'Segoe UI', system-ui, sans-serif",
              lineHeight: 1,
              marginBottom: 8,
            }}
          >
            NovaCoder
          </h1>
          <p
            style={{
              color: "rgba(148,163,184,0.8)",
              fontSize: 14,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontFamily: "monospace",
            }}
          >
            Multi-Language IDE
          </p>
        </div>

        {/* Language badges */}
        <div style={{ display: "flex", gap: 8 }}>
          {["Python", "C", "C++", "Java"].map((lang, i) => (
            <span
              key={lang}
              style={{
                padding: "4px 12px",
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                fontFamily: "monospace",
                border: "1px solid rgba(139,92,246,0.4)",
                color: "#a78bfa",
                background: "rgba(139,92,246,0.1)",
                animation: `fadeInUp 0.4s ease ${0.2 + i * 0.1}s both`,
              }}
            >
              {lang}
            </span>
          ))}
        </div>

        {/* Loading bar */}
        <div
          style={{
            width: 200,
            height: 3,
            background: "rgba(255,255,255,0.1)",
            borderRadius: 4,
            overflow: "hidden",
            marginTop: 8,
          }}
        >
          <div
            style={{
              height: "100%",
              background: "linear-gradient(90deg, #8b5cf6, #06b6d4)",
              borderRadius: 4,
              animation: "loadBar 1.6s ease forwards",
            }}
          />
        </div>

        {/* Made by text */}
        <p
          style={{
            color: "rgba(148,163,184,0.5)",
            fontSize: 11,
            fontFamily: "monospace",
            letterSpacing: "0.05em",
            marginTop: 4,
          }}
        >
          made by neev with love ❤️
        </p>
      </div>

      <style>{`
        @keyframes pulseOrb {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.2); opacity: 1; }
        }
        @keyframes spinGlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes loadBar {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
