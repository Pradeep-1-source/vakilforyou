import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getAppUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/services", "/lawyers", "/book"],
        disallow: ["/admin", "/api", "/account", "/booking"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
