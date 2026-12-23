import { NextResponse } from "next/server";
import { getAdminContext, revalidatePublicSite } from "@/lib/admin-api";
import { websiteSettingsSchema } from "@/lib/validations";
import { DEFAULT_WEBSITE_SETTINGS } from "@/lib/data/public";

export async function GET() {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { data, error } = await ctx.adminClient
    .from("website_settings")
    .select("*")
    .eq("site_key", "main")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ settings: data ?? DEFAULT_WEBSITE_SETTINGS });
}

export async function PATCH(request: Request) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const body = await request.json();
  const parsed = websiteSettingsSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings payload." },
      { status: 400 }
    );
  }

  let { data, error } = await ctx.adminClient
    .from("website_settings")
    .upsert(
      {
        site_key: "main",
        ...parsed.data,
      },
      { onConflict: "site_key" }
    )
    .select("*")
    .single();

  if (error && (error.code === "PGRST204" || error.message.includes("column"))) {
    const fallbackData = { ...parsed.data };
    delete fallbackData.mission_text;
    delete fallbackData.vision_text;
    delete fallbackData.how_we_help_text;
    delete fallbackData.registration_info;
    delete fallbackData.free_legal_aid_eligibility;
    delete fallbackData.legal_notice_aid_note;
    delete fallbackData.map_embed_url;

    const retry = await ctx.adminClient
      .from("website_settings")
      .upsert(
        {
          site_key: "main",
          ...fallbackData,
        },
        { onConflict: "site_key" }
      )
      .select("*")
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  return NextResponse.json({ settings: data });
}
