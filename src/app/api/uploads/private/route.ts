import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";

const PRIVATE_BUCKETS = new Set(["client-uploads", "registration-docs"]);

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "audio/webm",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
]);

const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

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
    const folder = String(formData.get("folder") || "submissions")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 40) || "submissions";

    if (!PRIVATE_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: "Invalid private bucket." }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    // Strip codec parameters e.g. "audio/webm;codecs=opus"
    const cleanMime = file.type.split(";")[0].trim().toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(cleanMime)) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Allowed: PDF, JPG, PNG, WebP, or Audio (MP3, WAV, WebM, OGG, M4A).",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES || file.size === 0) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 15 MB." },
        { status: 400 }
      );
    }

    const rawExt = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${rawExt}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await adminClient.storage
      .from(bucket)
      .upload(filePath, arrayBuffer, {
        contentType: cleanMime,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    // Store internal bucket:path reference — never expose a public URL for private client files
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
