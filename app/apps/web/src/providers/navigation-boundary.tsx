"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  useNavigationGuard,
  type NavigationGuardParams,
} from "nextjs-nav-guard";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  NavigationBlocker,
  NavigationBoundaryContext,
} from "./interfaces/navigation-boundary.interface";
import type { NavigationAction } from "./navigation.types";

const NavigationContext = createContext<NavigationBoundaryContext | null>(null);

/** One boundary for links and actions that change the active workspace. */
export function NavigationBoundary({ children }: { children: ReactNode }) {
  const t = useTranslations("quotes");
  const blocker = useRef<NavigationBlocker | null>(null);
  const acceptingRouter = useRef(false);
  const bypass = useRef(false);
  const [pending, setPending] = useState<{ action: NavigationAction } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [recoverable, setRecoverable] = useState(true);
  const [canSave, setCanSave] = useState(true);
  const register = useCallback((value: NavigationBlocker) => {
    blocker.current = value;
    setCanSave(Boolean(value.save));
    setRecoverable(value.recoverable ?? true);
    return () => {
      if (blocker.current === value) blocker.current = null;
    };
  }, []);
  const request = useCallback((action: NavigationAction) => {
    if (blocker.current?.hasUnsaved) setPending({ action });
    else void action();
  }, []);
  const context = useMemo(() => ({ register, request }), [register, request]);

  const enabled = useCallback(
    ({ type }: NavigationGuardParams) =>
      type !== "refresh" &&
      !bypass.current &&
      (acceptingRouter.current || Boolean(blocker.current?.hasUnsaved)),
    [],
  );
  const routerGuard = useNavigationGuard({ enabled });
  // A successful save must not cancel the already-confirming router attempt.
  useLayoutEffect(() => {
    acceptingRouter.current = routerGuard.active;
  }, [routerGuard.active]);
  async function leave() {
    if (routerGuard.active) {
      routerGuard.accept();
      return;
    }
    const action = pending?.action;
    setPending(null);
    bypass.current = true;
    try {
      await action?.();
    } finally {
      bypass.current = false;
    }
  }

  return (
    <NavigationContext.Provider value={context}>
      {children}
      <Dialog
        open={Boolean(pending) || routerGuard.active}
        onOpenChange={(open) => {
          if (!open && !saving) {
            setPending(null);
            routerGuard.reject();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("unsavedTitle")}</DialogTitle>
            <DialogDescription>
              {t(
                !canSave
                  ? "unfinishedVerification"
                  : recoverable
                    ? "unsavedDescription"
                    : "unsavedSettingsDescription",
              )}
            </DialogDescription>
          </DialogHeader>
          <Button
            disabled={saving}
            onClick={async () => {
              if (!canSave) {
                setPending(null);
                routerGuard.reject();
                return;
              }
              setSaving(true);
              try {
                if (await blocker.current?.save?.()) {
                  await leave();
                }
              } finally {
                setSaving(false);
              }
            }}
          >
            {t(canSave ? "saveAndLeave" : "stay")}
          </Button>
          <Button
            variant="outline"
            disabled={saving}
            onClick={() => {
              blocker.current?.discard?.();
              void leave();
            }}
          >
            {t(recoverable ? "leaveWithRecovery" : "discardAndLeave")}
          </Button>
        </DialogContent>
      </Dialog>
    </NavigationContext.Provider>
  );
}

export function useNavigationBoundary() {
  const context = useContext(NavigationContext);
  if (!context)
    throw new Error("NavigationBoundary is required for workspace navigation.");
  return context;
}
