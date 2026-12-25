import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";

const PRIVATE_BUCKETS = new Set(["client-uploads", "registration-docs"]);

const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "heic",
  "webm",
  "mp3",
  "wav",
  "m4a",
  "aac",
  "ogg",
  "opus",
  "mp4",
  "3gp",
]);

const EXT_TO_MIME: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  webm: "audio/webm",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  aac: "audio/aac",
  ogg: "audio/ogg",
  opus: "audio/opus",
  mp4: "audio/mp4",
  "3gp": "audio/3gpp",
};

const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Storage service is not configured yet." },
        { status: 503 }
      );
    }

    const adminClient = createSupabaseAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        { error: "Storage admin client unavailable." },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "client-uploads");
    const folder =
      String(formData.get("folder") || "submissions")
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 40) || "submissions";

    if (!PRIVATE_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: "Invalid private bucket." }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Uploaded file must not be empty and must be 20 MB or smaller." },
        { status: 400 }
      );
    }

    const rawExt =
      file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "";
    const cleanMime = (file.type || "").split(";")[0].trim().toLowerCase();

    const isAllowedByMime =
      cleanMime.startsWith("audio/") ||
      cleanMime.startsWith("image/") ||
      cleanMime === "application/pdf" ||
      cleanMime === "video/webm";
    const isAllowedByExt = ALLOWED_EXTENSIONS.has(rawExt);

    if (!isAllowedByMime && !isAllowedByExt) {
      return NextResponse.json(
        {
          error:
            "Unsupported file format. Please upload PDF, JPG, PNG, WebP, or an audio recording (WebM, MP3, WAV, M4A, OGG).",
        },
        { status: 400 }
      );
    }

    const resolvedExt = isAllowedByExt
      ? rawExt
      : cleanMime.includes("pdf")
      ? "pdf"
      : cleanMime.includes("png")
      ? "png"
      : cleanMime.includes("webp")
      ? "webp"
      : cleanMime.startsWith("image/")
      ? "jpg"
      : cleanMime.includes("mp4")
      ? "m4a"
      : cleanMime.includes("mpeg")
      ? "mp3"
      : cleanMime.includes("ogg")
      ? "ogg"
      : "webm";

    const contentType =
      cleanMime && cleanMime !== "application/octet-stream"
        ? cleanMime
        : EXT_TO_MIME[resolvedExt] || "application/octet-stream";

    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${resolvedExt}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await adminClient.storage
      .from(bucket)
      .upload(filePath, arrayBuffer, {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Storage upload failed: ${uploadError.message}` },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        storageRef: `${bucket}:${filePath}`,
        fileName: file.name,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to upload confidential file." },
      { status: 500 }
    );
  }
}
