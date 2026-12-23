import { NextResponse } from "next/server";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const publicClient = createSupabasePublicClient();
    const adminClient = createSupabaseAdminClient();
    if (!publicClient || !adminClient) {
      return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
    }

    const { data: resource, error } = await publicClient
      .from("legal_resources")
      .select("*")
      .eq("id", id)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !resource) {
      return NextResponse.json({ error: "Resource not found." }, { status: 404 });
    }

    // Never serve paid documents without completed payment verification
    if (resource.is_paid || (resource.fee_inr && resource.fee_inr > 0)) {
      return NextResponse.json(
        {
          error:
            "This paid legal format requires completed payment verification before download.",
        },
        { status: 402 }
      );
    }

    if (resource.file_path && resource.file_path.includes(":")) {
      const [bucket, ...rest] = resource.file_path.split(":");
      const path = rest.join(":");
      const { data: signed, error: signErr } = await adminClient.storage
        .from(bucket)
        .createSignedUrl(path, 120);
      if (signErr || !signed?.signedUrl) {
        return NextResponse.json({ error: "Unable to prepare download." }, { status: 400 });
      }
      return NextResponse.redirect(signed.signedUrl);
    }

    if (resource.external_url) {
      return NextResponse.redirect(resource.external_url);
    }

    return NextResponse.json({ error: "No downloadable file attached." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Download error." }, { status: 500 });
  }
}
