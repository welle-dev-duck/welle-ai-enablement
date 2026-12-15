"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { authClient } from "@/features/auth/client/auth-client";
import { useT } from "@/i18n/use-t";
import { useSignOutGuard } from "./confirmation";
import { NoticeBell } from "./notice-bell";
import "./course-header.css";

export function CourseHeader({
  home,
  login,
  children,
}: {
  home: string;
  login: string;
  children: ReactNode;
}) {
  const t = useT();
  const path = usePathname();
  return (
    <header className="bar">
      <div className="wrap">
        <a className="brand" href={home} aria-label={t("courses.homeLogo")}>
          <Image alt="" width={42} height={36} src="/assets/welle.svg" />
          Welle
        </a>
        <nav aria-label={t("courses.menu")}>
          <Link
            href="/courses"
            aria-current={path.startsWith("/courses") ? "location" : undefined}
          >
            {t("courses.catalog")}
          </Link>
          {children && (
            <>
              <Link
                href="/library"
                aria-current={
                  path === "/library" || path.startsWith("/learn/")
                    ? "location"
                    : undefined
                }
              >
                {t("courses.library")}
              </Link>
              <Link
                href="/team"
                aria-current={path === "/team" ? "page" : undefined}
              >
                {t("courses.myTeam")}
              </Link>
            </>
          )}
        </nav>
        {children ? (
          <div className="accountActions">
            <NoticeBell key={path} inInbox={path === "/inbox"} />
            {children}
          </div>
        ) : (
          <a className="barLogin" href={login}>
            {t("courses.login")} <ArrowUpRight size={17} />
          </a>
        )}
      </div>
    </header>
  );
}

export function CourseAccount({ email }: { email: string }) {
  const allow = useSignOutGuard();
  return (
    <AccountMenu
      email={email}
      requestSignOut={async (signOut) => {
        if (await allow()) await signOut();
      }}
    />
  );
}

export function AccountMenu({
  email,
  requestSignOut,
}: {
  email: string;
  requestSignOut: (signOut: () => Promise<void>) => void;
}) {
  const t = useT();
  const path = usePathname();
  const router = useRouter();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const element = menu.current!;
    const dismiss = (event: Event) => {
      if (element.open && !element.contains(event.target as Node))
        element.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  return (
    <details
      className="account"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>
        {t("courses.account")} <ChevronDown size={16} />
      </summary>
      <div
        onClick={(event) => {
          if ((event.target as Element).closest("a, button"))
            menu.current!.open = false;
        }}
      >
        <strong>{email}</strong>
        <Link
          aria-current={path === "/profile" ? "page" : undefined}
          href="/profile"
        >
          {t("courses.profile")}
        </Link>
        <Link href="/library#certificates">{t("courses.certificates")}</Link>
        <Link
          aria-current={path === "/settings" ? "page" : undefined}
          href="/settings"
        >
          {t("courses.settings")}
        </Link>
        <Link
          aria-current={path === "/orders" ? "page" : undefined}
          href="/orders"
        >
          {t("courses.orders")}
        </Link>
        <button
          onClick={() =>
            requestSignOut(async () => {
              await authClient.signOut();
              router.replace("/courses");
              router.refresh();
            })
          }
        >
          {t("courses.signOut")}
        </button>
      </div>
    </details>
  );
}
