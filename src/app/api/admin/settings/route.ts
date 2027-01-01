import { NextResponse } from "next/server";
import { getAdminContext, revalidatePublicSite } from "@/lib/admin-api";
import { websiteSettingsSchema } from "@/lib/validations";
import { DEFAULT_WEBSITE_SETTINGS } from "@/lib/data/public";
import { DEFAULT_SITE_STATS } from "@/types/upgrade";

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

  const base = data ?? DEFAULT_WEBSITE_SETTINGS;
  const socialLinksRaw = (base.social_links || {}) as Record<string, unknown>;
  const fallbackStats =
    socialLinksRaw.__site_stats && typeof socialLinksRaw.__site_stats === "object"
      ? (socialLinksRaw.__site_stats as Record<string, unknown>)
      : null;

  return NextResponse.json({
    settings: {
      ...base,
      site_stats: {
        ...DEFAULT_SITE_STATS,
        ...(fallbackStats || {}),
        ...((base as Record<string, unknown>).site_stats as Record<string, unknown> || {}),
      },
    },
  });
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

  const payload = { ...parsed.data } as Record<string, unknown>;

  let { data, error } = await ctx.adminClient
    .from("website_settings")
    .upsert(
      {
        site_key: "main",
        ...payload,
      },
      { onConflict: "site_key" }
    )
    .select("*")
    .single();

  if (error && (error.code === "PGRST204" || error.message.includes("column"))) {
    const fallbackData: Record<string, unknown> = { ...payload };
    const pendingStats = fallbackData.site_stats;
    delete fallbackData.site_stats;
    delete fallbackData.mission_text;
    delete fallbackData.vision_text;
    delete fallbackData.how_we_help_text;
    delete fallbackData.registration_info;
    delete fallbackData.free_legal_aid_eligibility;
    delete fallbackData.legal_notice_aid_note;
    delete fallbackData.map_embed_url;

    // Preserve/persist site_stats inside social_links.__site_stats if migration 013 column isn't added yet
    if (pendingStats) {
      const { data: curr } = await ctx.adminClient
        .from("website_settings")
        .select("social_links")
        .eq("site_key", "main")
        .maybeSingle();
      const existingSocial =
        (fallbackData.social_links as Record<string, unknown>) ||
        (curr?.social_links as Record<string, unknown>) ||
        {};
      fallbackData.social_links = {
        ...existingSocial,
        __site_stats: pendingStats,
      };
    }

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
