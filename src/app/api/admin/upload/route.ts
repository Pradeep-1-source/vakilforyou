import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-api";

const ALLOWED_BUCKETS = new Set([
  "service-images",
  "category-images",
  "lawyer-images",
  "site-assets",
  "associate-images",
  "legal-resources",
  "founder-images",
]);
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "svg",
  "pdf",
  "doc",
  "docx",
]);

export async function POST(request: Request) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "site-assets");

    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: "Invalid storage bucket." }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const baseMime = (file.type || "").split(";")[0].trim().toLowerCase();
    const mimeOk = baseMime ? ALLOWED_MIME_TYPES.has(baseMime) : ALLOWED_EXTENSIONS.has(ext);
    if (!mimeOk && !ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, SVG, PDF, DOC, or DOCX files are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "File cannot be empty." }, { status: 400 });
    }

    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be 20 MB or smaller." },
        { status: 400 }
      );
    }

    const resolvedContentType =
      baseMime === "image/jpg"
        ? "image/jpeg"
        : baseMime || (ext === "pdf" ? "application/pdf" : "image/jpeg");
    const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await ctx.adminClient.storage
      .from(bucket)
      .upload(filePath, arrayBuffer, {
        contentType: resolvedContentType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    if (bucket === "legal-resources") {
      return NextResponse.json({ url: `${bucket}:${filePath}`, storageRef: `${bucket}:${filePath}` }, { status: 201 });
    }

    const { data: urlData } = ctx.adminClient.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return NextResponse.json({ url: urlData.publicUrl }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
