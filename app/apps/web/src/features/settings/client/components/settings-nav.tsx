"use client";
import { useT } from "@/i18n/use-t";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const items = [
  { href: "/app/settings/profile", label: "app.common.interface.profile" },
  { href: "/app/settings/account", label: "app.common.interface.account" },
  {
    href: "/app/settings/preferences",
    label: "app.common.interface.preferences",
  },
] as const;

export function SettingsNav() {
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
                ? "text-foreground"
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
