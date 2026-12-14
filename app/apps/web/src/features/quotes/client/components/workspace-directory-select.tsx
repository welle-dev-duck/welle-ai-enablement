"use client";

import { useState, type ComponentProps } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Check, ChevronsUpDown, Pencil } from "lucide-react";
import { z } from "zod";
import {
  CustomerResponseDtoSchema,
  ProjectResponseDtoSchema,
} from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { ErrorToast } from "@/components/ui/error-toast";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { useDebounce } from "@/hooks/use-debounce";
import { workspaceRequest } from "@/lib/workspace-api";
import { WorkspaceDirectoryIdentity } from "./workspace-directory-identity";

const entitySchema = z.union([
  CustomerResponseDtoSchema,
  ProjectResponseDtoSchema,
]);
const resultSchema = z.object({ data: z.array(entitySchema) });

export function WorkspaceDirectorySelect({
  kind,
  organizationId,
  selectedId,
  selected,
  initialSearch,
  placeholder,
  projectCustomers,
  disabled,
  onSelected,
}: {
  kind: "customers" | "projects";
  organizationId: string;
  selectedId?: string | null;
  selected?: ComponentProps<typeof WorkspaceDirectoryIdentity> | null;
  initialSearch?: string;
  placeholder?: string;
  projectCustomers?: z.infer<typeof CustomerResponseDtoSchema>[];
  disabled?: boolean;
  onSelected: (entity: z.infer<typeof entitySchema>) => void;
}) {
  const t = useTranslations("quotes");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search);
  const activeCustomers =
    projectCustomers?.filter((customer) => !customer.archived) ?? [];
  const showProjectCustomers = !search.trim() && activeCustomers.length > 0;
  const directorySearch = search.trim() ? debounced.trim() : "";
  const searchReady = directorySearch === search.trim();
  const query = useQuery({
    queryKey: ["workspace", organizationId, kind + "-picker", directorySearch],
    queryFn: ({ signal }) =>
      workspaceRequest(
        `${kind}?${new URLSearchParams({ search: directorySearch })}`,
        resultSchema,
        { signal },
      ),
    enabled: open && !showProjectCustomers && searchReady,
  });
  const searchLabel = t(
    kind === "customers" ? "searchCustomers" : "searchProjects",
  );
  const label = selected
    ? t(kind === "customers" ? "changeCustomer" : "changeProject")
    : (placeholder ?? t(kind === "customers" ? "customer" : "project"));
  const searching = !showProjectCustomers && (!searchReady || query.isFetching);
  const options = showProjectCustomers
    ? activeCustomers
    : searchReady
      ? (query.data?.data.slice(0, 10) ?? [])
      : [];

  return (
    <div
      className={
        selected
          ? "flex items-center justify-between gap-3 rounded-lg bg-muted/60 p-4"
          : ""
      }
    >
      {selected && <WorkspaceDirectoryIdentity {...selected} />}
      <Popover
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          setSearch(value && !selected ? (initialSearch ?? "") : "");
        }}
      >
        <PopoverTrigger
          render={
            <Button
              type="button"
              role="combobox"
              aria-label={label}
              aria-expanded={open}
              variant={selected ? "ghost" : "outline"}
              disabled={disabled}
              className={
                selected ? "size-8 shrink-0 p-0" : "w-full justify-between"
              }
            />
          }
        >
          {selected ? (
            <Pencil className="size-4" aria-hidden="true" />
          ) : (
            <>
              <span className="truncate">{placeholder ?? searchLabel}</span>
              <ChevronsUpDown className="size-4 shrink-0" />
            </>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-[min(28rem,calc(100vw-2.5rem))] max-w-[var(--available-width)] p-0">
          {query.isError && searchReady && !showProjectCustomers && (
            <ErrorToast message={t("requestError")} />
          )}
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={searchLabel}
              value={search}
              onValueChange={setSearch}
            />
            <CommandList aria-busy={searching}>
              <CommandEmpty>
                {t(
                  searching
                    ? "loading.options"
                    : query.error
                      ? "requestError"
                      : "empty",
                )}
              </CommandEmpty>
              <CommandGroup
                heading={
                  showProjectCustomers ? t("projectCustomerOptions") : undefined
                }
              >
                {options.map((entity) => (
                  <CommandItem
                    key={entity.id}
                    value={entity.id}
                    onSelect={() => {
                      onSelected(entity);
                      setSearch("");
                      setOpen(false);
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <WorkspaceDirectoryIdentity {...entity} />
                    </div>
                    {selectedId === entity.id && <Check className="size-4" />}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
