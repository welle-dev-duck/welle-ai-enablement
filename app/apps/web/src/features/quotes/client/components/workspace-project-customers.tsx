"use client";
import { useState } from "react";
import { useController } from "react-hook-form";
import { useQuery, useQueries } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { authClient } from "@/features/auth/client/auth-client";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
  CommandEmpty,
} from "@/components/ui/command";
import {
  CustomerPageResponseDtoSchema,
  CustomerResponseDtoSchema,
} from "@/generated/api.schemas";
import { useDebounce } from "@/hooks/use-debounce";
import { workspaceRequest } from "@/lib/workspace-api";
import { WorkspaceDirectoryIdentity } from "./workspace-directory-identity";

export function WorkspaceProjectCustomers({
  value = [],
}: {
  value?: string[];
}) {
  const t = useTranslations("quotes");
  const { data: organization } = authClient.useActiveOrganization();
  const { field } = useController({ name: "customerIds", defaultValue: value });
  const ids: string[] = field.value || [];
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search);
  const query = useQuery({
    queryKey: [
      "workspace",
      organization?.id,
      "project-customer-options",
      debounced,
    ],
    queryFn: ({ signal }) =>
      workspaceRequest(
        "customers?" + new URLSearchParams({ search: debounced }),
        CustomerPageResponseDtoSchema,
        { signal },
      ),
    enabled: Boolean(organization?.id),
  });
  const selected = useQueries({
    queries: ids.map((id) => ({
      queryKey: ["workspace", organization?.id, "customer", id],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        workspaceRequest("customers/" + id, CustomerResponseDtoSchema, {
          signal,
        }),
    })),
  });
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{t("customers.title")}</p>
      <div className="space-y-2">
        {ids.map((id, index) => (
          <div
            key={id}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <Link
              className="hover:underline"
              href={"/app/customer-detail?id=" + id}
            >
              {selected[index]?.data?.name || t("loading.options")}
            </Link>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={t("removeProjectCustomer")}
              onClick={() =>
                field.onChange(ids.filter((value) => value !== id))
              }
            >
              <X className="size-4" />
            </Button>
          </div>
        ))}
      </div>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              aria-label={t("selectProjectCustomers")}
            />
          }
        >
          {t("selectProjectCustomers")}
        </PopoverTrigger>
        <PopoverContent className="w-[min(28rem,calc(100vw-2.5rem))] p-0">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={t("searchCustomers")}
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandEmpty>
                {t(query.isFetching ? "loading.options" : "empty")}
              </CommandEmpty>
              {query.data?.data.map((customer) => (
                <CommandItem
                  value={customer.id}
                  key={customer.id}
                  onSelect={() =>
                    field.onChange(
                      ids.includes(customer.id)
                        ? ids.filter((id) => id !== customer.id)
                        : [...ids, customer.id],
                    )
                  }
                >
                  <div className="min-w-0 flex-1">
                    <WorkspaceDirectoryIdentity {...customer} />
                  </div>
                  {ids.includes(customer.id) && <Check className="size-4" />}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
