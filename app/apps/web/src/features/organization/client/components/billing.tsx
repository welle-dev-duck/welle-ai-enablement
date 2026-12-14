"use client";
import { useT } from "@/i18n/use-t";

import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authClient } from "@/features/auth/client/auth-client";
import { SettingsSection } from "@/features/settings/client/components/settings-section";

export function OrganizationBilling() {
  const t = useT();
  const { data: organization, isPending } = authClient.useActiveOrganization();

  if (isPending) {
    return <Spinner />;
  }

  if (!organization) {
    return null;
  }

  const seats = organization.members?.length ?? 0;

  return (
    <div className="flex w-full max-w-4xl flex-col gap-8">
      <section className="flex max-w-4xl items-center justify-between gap-5 rounded-lg bg-primary p-8 text-primary-foreground">
        <div>
          <p className="eyebrow text-primary-foreground/65">
            {t("app.features.organization.billing.currentPlan")}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-semibold">
            {t("app.features.organization.billing.free")}
          </h2>
          <p className="mt-2 text-xs text-primary-foreground/70">
            {seats} {t("app.features.organization.billing.members")}
          </p>
        </div>
        <div>
          <p className="font-heading text-5xl font-medium tracking-tight">
            0 €
          </p>
          <p className="mt-2 text-right text-xs text-primary-foreground/70">
            {t("app.features.organization.billing.month")}
          </p>
        </div>
      </section>
      <SettingsSection
        title={t("app.features.organization.billing.paymentMethod")}
      >
        <p className="text-sm text-muted-foreground">
          {t("app.features.organization.billing.noPaymentMethod")}
        </p>
      </SettingsSection>
      <SettingsSection
        title={t("app.features.organization.billing.invoices")}
        className="max-w-3xl"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                {t("app.features.organization.billing.date")}
              </TableHead>
              <TableHead>
                {t("app.features.organization.billing.amount")}
              </TableHead>
              <TableHead>
                {t("app.features.organization.billing.status")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={3} className="text-muted-foreground">
                {t("app.features.organization.billing.noInvoices")}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </SettingsSection>
    </div>
  );
}
