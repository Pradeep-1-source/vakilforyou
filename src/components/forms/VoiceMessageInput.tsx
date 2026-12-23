"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, Loader2, Mic, Square, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface VoiceMessageInputProps {
  value: string | null;
  onChange: (ref: string | null) => void;
}

export function VoiceMessageInput({ value, onChange }: VoiceMessageInputProps) {
  const { showToast } = useToast();
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function uploadBlob(blob: Blob, filename: string, mimeType: string) {
    setUploading(true);
    try {
      const file = new File([blob], filename, { type: mimeType });
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "client-uploads");
      fd.append("folder", "voice-notes");

      const res = await fetch("/api/uploads/private", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Voice upload failed");

      onChange(json.storageRef);
      setPreviewUrl(URL.createObjectURL(blob));
      showToast({
        title: "Voice Note Saved",
        description: "Audio uploaded privately.",
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Voice Upload Failed",
        description: err instanceof Error ? err.message : "Could not upload audio",
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  async function startRecording() {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      showToast({
        title: "Microphone Unavailable",
        description: "Please upload an audio file instead.",
        type: "error",
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        uploadBlob(blob, `voice-note-${Date.now()}.webm`, blob.type || "audio/webm");
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      showToast({
        title: "Permission Denied",
        description: "Allow microphone access or upload an audio file.",
        type: "error",
      });
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadBlob(file, file.name, file.type || "audio/mpeg");
    e.target.value = "";
  }

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-bold uppercase tracking-wider text-[#092B50]">
        Voice Message (Optional — Record or Upload Audio)
      </label>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#092B50]/20 bg-[#F7FAFF] p-4">
        {!recording ? (
          <button
            type="button"
            disabled={uploading}
            onClick={startRecording}
            className="inline-flex items-center gap-2 rounded-lg bg-[#092B50] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#050505] disabled:opacity-50"
          >
            <Mic className="h-4 w-4 text-[#F5BD36]" />
            Record Voice Note
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white animate-pulse"
          >
            <Square className="h-4 w-4" />
            Stop &amp; Save Recording
          </button>
        )}

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#092B50]/30 bg-white px-4 py-2 text-xs font-semibold text-[#092B50] transition hover:border-[#F5BD36]">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          Upload Audio File
          <input
            type="file"
            accept="audio/*"
            disabled={uploading || recording}
            onChange={handleFilePick}
            className="sr-only"
          />
        </label>
      </div>

      {value && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
          <span className="flex items-center gap-2 font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Voice message attached securely
          </span>
          {previewUrl && (
            <audio controls src={previewUrl} className="h-8 max-w-[220px]" />
          )}
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setPreviewUrl(null);
            }}
            className="inline-flex items-center gap-1 text-red-600 hover:text-red-800"
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </button>
        </div>
      )}
    </div>
  );
}
