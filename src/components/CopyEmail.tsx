"use client";

import { useState } from "react";
import { profile } from "@/data/portfolio";

export function CopyEmail() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), 2500);
  };

  return (
    <button type="button" className="btn btn-outline" onClick={copy}>
      <span aria-live="polite">
        {status === "copied" ? "Tersalin" : status === "failed" ? "Gagal menyalin" : "Salin email"}
      </span>
    </button>
  );
}
