import { setRequestLocale } from "next-intl/server";
import { LandingPageClient } from "@/components/landing/LandingPageClient";
import { LandingSeoContent } from "@/components/landing/LandingSeoContent";
import { routing, type Locale } from "@/i18n/routing";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function Page({ params }: PageProps) {
  const { locale } = await params;

  setRequestLocale(locale);

  return (
    <>
      <LandingSeoContent locale={locale as Locale} />
      <LandingPageClient />
    </>
  );
}
