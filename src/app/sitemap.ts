import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { routing } from "@/i18n/routing";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-06-18");

  return routing.locales.map((locale) => ({
    url:
      locale === routing.defaultLocale
        ? `${SITE_URL}/`
        : `${SITE_URL}/${locale}/`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: locale === routing.defaultLocale ? 1 : 0.9,
  }));
}
