"use client";

import { useState, useCallback } from "react";
import { Toaster } from "react-hot-toast";
import dynamic from "next/dynamic";
import SplashScreen from "@/components/SplashScreen";

// Dynamically import IDE to avoid SSR issues
const IDELayout = dynamic(() => import("@/components/IDELayout"), { ssr: false });

export default function Home() {
  const [splashDone, setSplashDone] = useState(false);

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            fontFamily: "monospace",
            fontSize: 13,
            borderRadius: 8,
          },
        }}
      />
      {!splashDone && <SplashScreen onFinish={handleSplashFinish} />}
      <div
        style={{
          opacity: splashDone ? 1 : 0,
          transition: "opacity 0.4s ease",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <IDELayout />
      </div>
    </>
  );
}
