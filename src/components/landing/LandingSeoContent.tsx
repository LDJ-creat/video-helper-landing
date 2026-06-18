import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

type LandingSeoContentProps = {
  locale: Locale;
};

export async function LandingSeoContent({ locale }: LandingSeoContentProps) {
  const t = await getTranslations({ locale });

  return (
    <section aria-label="Video-Helper product overview" className="sr-only">
      <h1>
        {t("hero.title1")} {t("hero.title2")}
      </h1>
      <p>{t("hero.description")}</p>
      <h2>{t("features.mindmaps.title")}</h2>
      <p>{t("features.mindmaps.desc")}</p>
      <h2>{t("features.notes.title")}</h2>
      <p>{t("features.notes.desc")}</p>
      <h2>{t("features.interaction.title")}</h2>
      <p>{t("features.interaction.desc")}</p>
    </section>
  );
}
