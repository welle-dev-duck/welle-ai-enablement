"use client";
import { useEffect } from "react";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import type { useQuoteAutosave } from "../use-quote-autosave";

export function WorkspaceNavigationGuard({
  autosave,
  recoverable = true,
}: {
  autosave: ReturnType<typeof useQuoteAutosave>;
  recoverable?: boolean;
}) {
  const { register } = useNavigationBoundary();
  useEffect(
    () =>
      register({
        hasUnsaved: autosave.hasUnsaved,
        save: autosave.save,
        recoverable,
        discard: recoverable ? autosave.keepRecovery : undefined,
      }),
    [
      register,
      autosave.hasUnsaved,
      autosave.save,
      autosave.keepRecovery,
      recoverable,
    ],
  );
  return null;
}
