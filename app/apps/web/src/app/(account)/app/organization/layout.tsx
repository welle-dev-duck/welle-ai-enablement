import { getT } from "@/i18n/server";
import { OrganizationSettingsNav } from "@/features/organization/client/components/settings-nav";
export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();
  return (
    <div className="flex w-full min-w-0 flex-col gap-7">
      <header>
        <p className="eyebrow mb-2">{t("app.pages.organization.business")}</p>
        <h1 className="page-title">
          {t("app.pages.organization.organization")}
        </h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {t("app.pages.organization.sharedHomeKnowledgeQuotations")}
        </p>
      </header>
      <OrganizationSettingsNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
