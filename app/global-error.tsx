"use client";

import { useEffect } from "react";
import { TriangleAlert, RefreshCw } from "lucide-react";

/** Catches failures inside the root layout itself (must render html/body). */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CaterPro] global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          background: "#fdfbf7",
          color: "#241b18",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div>
          <div
            style={{
              width: 64,
              height: 64,
              margin: "0 auto",
              borderRadius: "50%",
              background: "#fdecec",
              color: "#b42318",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TriangleAlert size={30} />
          </div>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 28, marginTop: 20 }}>
            CaterPro hit an unexpected error
          </h1>
          <p style={{ color: "#83716a", maxWidth: 420, margin: "12px auto 0" }}>
            The app failed to start properly. Reloading the page usually fixes it.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              padding: "12px 24px",
              borderRadius: 10,
              border: "none",
              background: "#751a36",
              color: "#fdfbf7",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <RefreshCw size={16} /> Reload app
          </button>
        </div>
      </body>
    </html>
  );
}
