"use client";

import React, { useState } from "react";
import { Download, ExternalLink, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface PrivateFileLinkButtonProps {
  storageRef: string;
  label: string;
  variant?: "open" | "download";
}

export function PrivateFileLinkButton({
  storageRef,
  label,
  variant = "open",
}: PrivateFileLinkButtonProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleOpen() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/files/signed-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storageRef }),
      });
      const json = await res.json();
      if (!res.ok || !json.signedUrl) {
        throw new Error(json.error || "Unable to generate signed URL");
      }
      window.open(json.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      showToast({
        title: "File Access Error",
        description: err instanceof Error ? err.message : "Could not open file",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#092B50]/25 bg-[#F7FAFF] px-3 py-1.5 text-xs font-bold text-[#092B50] transition hover:border-[#F5BD36] hover:bg-[#FFFDF5] disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : variant === "download" ? (
        <Download className="h-3.5 w-3.5 text-[#d9a01c]" />
      ) : (
        <ExternalLink className="h-3.5 w-3.5 text-[#d9a01c]" />
      )}
      {label}
    </button>
  );
}
