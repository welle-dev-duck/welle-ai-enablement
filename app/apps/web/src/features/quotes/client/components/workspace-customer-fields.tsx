"use client";

import { useTranslations } from "next-intl";
import { z } from "zod";
import { CustomerInputDtoSchema } from "@/generated/api.schemas";
import type { WorkspaceCustomer } from "../workspace.types";
import {
  WorkspaceField,
  WorkspaceOption,
  WorkspaceSelect,
} from "@/components/ui/workspace-form";

export const customerCreateForm = CustomerInputDtoSchema.extend({
  type: CustomerInputDtoSchema.shape.type.or(z.literal("")),
});

export function customerCreateBody(body: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(body).filter(([, value]) => value !== ""),
  );
}

export function WorkspaceCustomerFields({
  customer,
  namePrefix = "",
  disabled,
}: {
  customer?: WorkspaceCustomer;
  namePrefix?: string;
  disabled?: boolean;
}) {
  const t = useTranslations("quotes");
  return (
    <>
      <WorkspaceField
        name={namePrefix + "name"}
        label={t("name")}
        placeholder={t("placeholders.name")}
        value={customer?.name}
        required
        disabled={disabled}
      />
      <WorkspaceSelect
        name={namePrefix + "type"}
        label={t("type")}
        value={customer?.type ?? ""}
        disabled={disabled}
      >
        {!customer && (
          <WorkspaceOption value="">{t("customerTypeDefault")}</WorkspaceOption>
        )}
        <WorkspaceOption value="person">{t("person")}</WorkspaceOption>
        <WorkspaceOption value="company">{t("company")}</WorkspaceOption>
      </WorkspaceSelect>
      <WorkspaceField
        name={namePrefix + "email"}
        label={t("email")}
        placeholder={t("placeholders.email")}
        value={customer?.email}
        type="email"
        disabled={disabled}
      />
      <WorkspaceField
        name={namePrefix + "phone"}
        label={t("phone")}
        placeholder={t("placeholders.phone")}
        value={customer?.phone}
        disabled={disabled}
      />
      <WorkspaceField
        name={namePrefix + "address"}
        label={t("address")}
        placeholder={t("placeholders.address")}
        value={customer?.address}
        type="textarea"
        disabled={disabled}
      />
      <WorkspaceField
        name={namePrefix + "vatId"}
        label={t("vatId")}
        placeholder={t("placeholders.vatId")}
        value={customer?.vatId}
        disabled={disabled}
      />
    </>
  );
}
