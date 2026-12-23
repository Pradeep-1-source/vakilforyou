import type { MetadataRoute } from "next";
import { getAppUrl, isSupabaseConfigured } from "@/lib/env";
import { createSupabasePublicClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/services`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/lawyers`, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/book`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/privacy-policy`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/terms-and-conditions`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/refund-policy`, changeFrequency: "monthly", priority: 0.4 },
  ];

  if (!isSupabaseConfigured()) {
    return staticRoutes;
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) return staticRoutes;

  const [categoriesRes, servicesRes, lawyersRes] = await Promise.all([
    supabase
      .from("service_categories")
      .select("slug, updated_at")
      .eq("is_active", true),
    supabase.from("services").select("slug, updated_at").eq("is_active", true),
    supabase.from("lawyers").select("slug, updated_at").eq("is_active", true),
  ]);

  const categoryRoutes: MetadataRoute.Sitemap = (categoriesRes.data ?? []).map(
    (c: { slug: string; updated_at: string }) => ({
      url: `${baseUrl}/categories/${c.slug}`,
      lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.88,
    })
  );

  const serviceRoutes: MetadataRoute.Sitemap = (servicesRes.data ?? []).map(
    (s: { slug: string; updated_at: string }) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: s.updated_at ? new Date(s.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.85,
    })
  );

  const lawyerRoutes: MetadataRoute.Sitemap = (lawyersRes.data ?? []).map(
    (l: { slug: string; updated_at: string }) => ({
      url: `${baseUrl}/lawyers/${l.slug}`,
      lastModified: l.updated_at ? new Date(l.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.75,
    })
  );

  return [...staticRoutes, ...categoryRoutes, ...serviceRoutes, ...lawyerRoutes];
}
