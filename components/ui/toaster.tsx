"use client";

import { Toaster as HotToaster } from "react-hot-toast";

/** Global toast host — one instance, rendered by the root layout. */
export function Toaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          borderRadius: "12px",
          background: "#ffffff",
          color: "#241b18",
          border: "1px solid #eadfc9",
          boxShadow: "0 6px 24px -12px rgba(23,17,15,0.35)",
          fontSize: "14px",
          fontWeight: 500,
          padding: "12px 16px",
          maxWidth: "380px",
        },
        success: {
          iconTheme: { primary: "#3d7148", secondary: "#ffffff" },
        },
        error: {
          iconTheme: { primary: "#b42318", secondary: "#ffffff" },
        },
      }}
    />
  );
}
