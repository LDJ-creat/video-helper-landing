import LocaleLayout from "../[locale]/layout";
import LandingPage from "../[locale]/page";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo/metadata";

export function generateMetadata() {
  return buildPageMetadata(routing.defaultLocale);
}

export default function Home() {
  const params = Promise.resolve({ locale: routing.defaultLocale });

  return (
    <LocaleLayout params={params}>
      <LandingPage params={params} />
    </LocaleLayout>
  );
}
