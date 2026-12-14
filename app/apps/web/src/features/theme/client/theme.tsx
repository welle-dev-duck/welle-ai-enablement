"use client";

import { useEffect, useSyncExternalStore } from "react";

import { ThemeStorage, type ThemeChoice } from "../shared/theme.types";
export type { ThemeChoice } from "../shared/theme.types";
let volatileChoice: ThemeChoice = "system";

const storageKey = ThemeStorage.KEY;
const themeEvent = ThemeStorage.EVENT;

function readChoice(): ThemeChoice {
  try {
    const stored =
      window.localStorage.getItem(storageKey);
    return stored === "light" || stored === "dark" || stored === "system"
      ? stored
      : "system";
  } catch {
    return volatileChoice;
  }
}

function resolvedTheme(choice: ThemeChoice) {
  if (choice === "light" || choice === "dark") {
    return choice;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onStoreChange);
  window.addEventListener(themeEvent, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    media.removeEventListener("change", onStoreChange);
    window.removeEventListener(themeEvent, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function useTheme() {
  const choice = useSyncExternalStore(
    subscribe,
    readChoice,
    () => "system" as ThemeChoice,
  );
  const resolved = useSyncExternalStore(
    subscribe,
    () => resolvedTheme(readChoice()),
    () => "light" as "light" | "dark",
  );

  function setTheme(next: ThemeChoice) {
    volatileChoice = next;
    try {
      window.localStorage.setItem(storageKey, next);
    } catch {
      /* Theme still works when storage is unavailable. */
    }
    window.dispatchEvent(new Event(themeEvent));
  }

  return { choice, resolved, setTheme };
}

export function ThemeScope({ children }: { children: React.ReactNode }) {
  const { resolved } = useTheme();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolved === "dark");
    root.style.colorScheme = resolved;
  }, [resolved]);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      {children}
    </div>
  );
}
