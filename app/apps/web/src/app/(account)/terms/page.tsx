import { getT } from "@/i18n/server";
import { LegalShell } from "@/features/marketing/server/components/legal-shell";

export default async function TermsPage() {
  const t = await getT();
  return (
    <LegalShell
      title={t("app.common.interface.termsService")}
      updated="2026. szeptember 25."
    >
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.usingTheTemplate")}
        </h2>
        <p>{t("app.common.interface.theseTermsCoverUse")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.accounts")}
        </h2>
        <p>{t("app.common.interface.needAccurateNameEmail")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.organizations")}
        </h2>
        <p>{t("app.common.interface.personWhoCreatesOrganization")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.content")}
        </h2>
        <p>{t("app.common.interface.keepOwnershipProfileDetails")}</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {t("app.common.interface.endingUse")}
        </h2>
        <p>{t("app.common.interface.stopUsingTheTemplate")}</p>
      </section>
    </LegalShell>
  );
}
