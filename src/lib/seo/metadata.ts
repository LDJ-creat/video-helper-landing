import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { GITHUB_REPO, SITE_NAME, SITE_URL } from "@/lib/site";

export async function buildPageMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo" });

  const title = t("title");
  const description = t("description");
  const canonicalPath = locale === "en" ? "/" : `/${locale}/`;

  const canonical = `${SITE_URL}${canonicalPath}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: t("keywords").split(",").map((item) => item.trim()),
    applicationName: SITE_NAME,
    authors: [{ name: "Video-Helper Team", url: GITHUB_REPO }],
    creator: "Video-Helper",
    publisher: SITE_NAME,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
    alternates: {
      canonical,
      languages: {
        "en-US": `${SITE_URL}/`,
        "zh-CN": `${SITE_URL}/zh/`,
        "x-default": `${SITE_URL}/`,
      },
      types: {
        "text/plain": `${SITE_URL}/llms.txt`,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "zh" ? "zh_CN" : "en_US",
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: `${SITE_URL}/og.png`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/og.png`],
    },
  };
}
