import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-api";

export async function POST(request: Request) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  try {
    const body = await request.json();
    const storageRef = String(body?.storageRef || "");
    const colonIdx = storageRef.indexOf(":");
    if (colonIdx <= 0) {
      return NextResponse.json({ error: "Invalid file reference." }, { status: 400 });
    }

    const bucket = storageRef.slice(0, colonIdx);
    const path = storageRef.slice(colonIdx + 1);
    if (!bucket || !path) {
      return NextResponse.json({ error: "Invalid file reference." }, { status: 400 });
    }

    const { data, error } = await ctx.adminClient.storage
      .from(bucket)
      .createSignedUrl(path, 300); // 5-minute expiring signed URL for admin inspection

    if (error || !data?.signedUrl) {
      return NextResponse.json(
        { error: error?.message || "Unable to generate signed URL." },
        { status: 400 }
      );
    }

    return NextResponse.json({ signedUrl: data.signedUrl });
  } catch {
    return NextResponse.json(
      { error: "Failed to create signed download URL." },
      { status: 500 }
    );
  }
}
