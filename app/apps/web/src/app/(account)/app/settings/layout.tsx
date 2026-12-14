import { getT } from "@/i18n/server";
import { SettingsNav } from "@/features/settings/client/components/settings-nav";
export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();
  return (
    <div className="personal-settings flex w-full min-w-0 flex-col gap-8">
      <header>
        <h1 className="font-heading text-[28px] font-semibold tracking-tight">
          {t("app.pages.settings.personalSettings")}
        </h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {t("app.pages.settings.profileAccessWayWorking")}
        </p>
      </header>
      <SettingsNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
