import { getT } from "@/i18n/server";
import { LegalShell } from "@/features/marketing/server/components/legal-shell";

export default async function PrivacyPage() {
  const t = await getT();
  return (
    <LegalShell
      title={t("app.common.interface.privacyPolicy")}
      updated="2026. december 14."
    >
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          Érdeklődés a programok iránt
        </h2>
        <p>
          Az űrlap elküldésekor eltároljuk az e-mail-címedet, a kiválasztott
          programot, az üzenetedet, a beküldés oldalát és időpontját. Ezeket az
          adatokat a megkeresésed megválaszolásához használjuk.
        </p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.whatStore")}
        </h2>
        <p>{t("app.common.interface.whenCreateAccount")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.howUse")}
        </h2>
        <p>{t("app.common.interface.useInformationSignSend")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.preferencesDevice")}
        </h2>
        <p>{t("app.common.interface.themePreferenceSavedBrowser")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.howLongKeep")}
        </h2>
        <p>{t("app.common.interface.accountOrganizationDataStays")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.contact")}
        </h2>
        <p>{t("app.common.interface.askAboutDataEmail")}</p>
      </section>
    </LegalShell>
  );
}
