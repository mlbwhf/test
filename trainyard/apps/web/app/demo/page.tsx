"use client";

// The public read-only demo: signs this browser in as the demo visitor and opens the classes.
// The server refuses every change the demo visitor asks for (apps/api demo.ts, auth.ts).

import { useEffect } from "react";
import { setApiKey, setSupportWorkspace } from "@/lib/api";

export default function DemoPage() {
  useEffect(() => {
    setSupportWorkspace(null);
    setApiKey("demo");
    window.location.replace("/classroom");
  }, []);
  return (
    <main id="main" style={{ minHeight: "60vh", display: "grid", placeItems: "center", padding: "40px 16px", textAlign: "center" }}>
      <div>
        <h1 style={{ margin: "0 0 8px" }}>Opening the Trainyard demo…</h1>
        <p style={{ margin: 0 }}>A read-only workspace with every class and the main templates filled in.</p>
      </div>
    </main>
  );
}
