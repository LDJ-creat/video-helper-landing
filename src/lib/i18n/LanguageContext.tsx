"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { getPathname, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export function useLanguage() {
  const locale = useLocale() as Locale;
  const translate = useTranslations();
  const router = useRouter();
  const pathname = usePathname();

  const setLocale = (newLocale: Locale) => {
    router.replace(getPathname({ href: pathname, locale: newLocale }));
  };

  const t = (key: string, params?: Record<string, string | number>) => {
    return translate(key as never, params as never);
  };

  return { locale, setLocale, t };
}
