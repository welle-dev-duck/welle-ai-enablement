"use client";
import { useT } from "@/i18n/use-t";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const items = [
  { href: "/app/organization/general", label: "Általános" },
  { href: "/app/organization/branding", label: "Arculat" },
  {
    href: "/app/organization/members",
    label: "app.features.organization.billing.members",
  },
  { href: "/app/organization/billing", label: "Számlázás" },
] as const;

export function OrganizationSettingsNav() {
  const t = useT();
  const pathname = usePathname();

  return (
    <nav className="settings-tabs">
      {items.map((item) => {
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "settings-tab",
              active
                ? "font-semibold text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.dynamic(item.label)}
          </Link>
        );
      })}
    </nav>
  );
}
