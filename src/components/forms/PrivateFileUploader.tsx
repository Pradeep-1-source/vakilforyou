"use client";

import React, { useState } from "react";
import { CheckCircle2, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface PrivateFileUploaderProps {
  label: string;
  hint?: string;
  bucket: "client-uploads" | "registration-docs";
  folder: string;
  accept: string;
  multiple?: boolean;
  maxFiles?: number;
  value: string[];
  onChange: (refs: string[]) => void;
}

export function PrivateFileUploader({
  label,
  hint,
  bucket,
  folder,
  accept,
  multiple = true,
  maxFiles = 5,
  value,
  onChange,
}: PrivateFileUploaderProps) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    if (value.length + files.length > maxFiles) {
      showToast({
        title: "Upload Limit Reached",
        description: `Maximum ${maxFiles} file(s) allowed here.`,
        type: "error",
      });
      e.target.value = "";
      return;
    }

    setUploading(true);
    const nextRefs = [...value];

    try {
      for (const file of files) {
        if (file.size > 15 * 1024 * 1024) {
          throw new Error(`${file.name} exceeds 15 MB.`);
        }
        const fd = new FormData();
        fd.append("file", file);
        fd.append("bucket", bucket);
        fd.append("folder", folder);
        const res = await fetch("/api/uploads/private", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || `Failed to upload ${file.name}`);
        }
        nextRefs.push(json.storageRef);
      }
      onChange(nextRefs);
      showToast({
        title: "Uploaded Securely",
        description: "Stored in private encrypted storage.",
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Upload Failed",
        description: err instanceof Error ? err.message : "Could not upload file.",
        type: "error",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removeAt(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-[#092B50]">
        {label}
      </label>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#092B50]/30 bg-[#F7FAFF] px-4 py-5 text-center transition hover:border-[#F5BD36] hover:bg-[#FFFDF5]">
        {uploading ? (
          <Loader2 className="h-6 w-6 animate-spin text-[#092B50]" />
        ) : (
          <Upload className="h-6 w-6 text-[#092B50]" />
        )}
        <span className="mt-2 text-xs font-semibold text-[#050505]">
          {uploading ? "Uploading to secure storage..." : "Click to select file(s)"}
        </span>
        {hint && <span className="mt-1 text-[11px] text-neutral-500">{hint}</span>}
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={uploading}
          onChange={handleFiles}
          className="sr-only"
        />
      </label>

      {value.length > 0 && (
        <ul className="space-y-1.5">
          {value.map((ref, idx) => (
            <li
              key={ref}
              className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs"
            >
              <span className="flex items-center gap-2 font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <FileText className="h-3.5 w-3.5" />
                Attached File #{idx + 1} (Private)
              </span>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="text-red-600 hover:text-red-800"
                aria-label="Remove file"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
