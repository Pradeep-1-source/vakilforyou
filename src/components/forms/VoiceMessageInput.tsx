"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mic, Square, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface VoiceMessageInputProps {
  value: string | null;
  onChange: (ref: string | null) => void;
  label?: string;
}

function getSupportedRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return undefined;
  }
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  return candidates.find((c) => MediaRecorder.isTypeSupported(c));
}

export function VoiceMessageInput({
  value,
  onChange,
  label = "Voice Message (Optional — Record or Upload Audio)",
}: VoiceMessageInputProps) {
  const { showToast } = useToast();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
    };
  }, []);

  async function uploadBlob(blob: Blob, filename: string, mimeType: string) {
    setErrorText(null);
    if (!blob || blob.size === 0) {
      const msg = "Recorded audio is empty. Please record for at least 1 second.";
      setErrorText(msg);
      showToast({ title: "Empty Recording", description: msg, type: "error" });
      return;
    }

    setUploading(true);
    try {
      const file = new File([blob], filename, { type: mimeType || "audio/webm" });
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "client-uploads");
      fd.append("folder", "voice-notes");

      const res = await fetch("/api/uploads/private", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.storageRef) {
        throw new Error(json.error || "Voice upload failed");
      }

      onChange(json.storageRef);
      setPreviewUrl(URL.createObjectURL(blob));
      showToast({
        title: "Voice Note Uploaded",
        description: "Voice message stored securely.",
        type: "success",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not upload voice message.";
      setErrorText(msg);
      onChange(null);
      showToast({
        title: "Voice Upload Failed",
        description: msg,
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  async function startRecording() {
    setErrorText(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      const msg = "Browser microphone recording is unavailable. Please upload an audio file instead.";
      setErrorText(msg);
      showToast({ title: "Microphone Unavailable", description: msg, type: "error" });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = getSupportedRecorderMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onerror = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        setRecording(false);
        setErrorText("Audio recording error occurred. Please upload an audio file instead.");
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        const actualMime = (recorder.mimeType || preferredMime || "audio/webm").split(";")[0];
        const ext = actualMime.includes("mp4")
          ? "m4a"
          : actualMime.includes("ogg")
          ? "ogg"
          : "webm";
        const blob = new Blob(chunksRef.current, { type: actualMime });
        uploadBlob(blob, `voice-note-${Date.now()}.${ext}`, actualMime);
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      const msg = "Microphone permission was denied. Allow mic access or upload an audio file.";
      setErrorText(msg);
      showToast({ title: "Permission Denied", description: msg, type: "error" });
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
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
        {label}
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
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white"
          >
            <Square className="h-4 w-4" />
            Stop Recording ({seconds}s)
          </button>
        )}

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#092B50]/30 bg-white px-4 py-2 text-xs font-semibold text-[#092B50] transition hover:border-[#F5BD36]">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {uploading ? "Uploading Audio..." : "Upload Audio File"}
          <input
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.webm"
            disabled={uploading || recording}
            onChange={handleFilePick}
            className="sr-only"
          />
        </label>
      </div>

      {errorText && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {value && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
          <span className="flex items-center gap-2 font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Voice message uploaded securely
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
