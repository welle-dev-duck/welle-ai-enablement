"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { QuoteAutosaveOptions } from "./interfaces/quote-autosave.interface";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  QuoteResponseDtoSchema,
  SaveQuoteDtoSchema,
} from "@/generated/api.schemas";
import { ApiError } from "@/lib/api-error";
import { changedFields } from "@/lib/changed-fields";
import { workspaceRequest } from "@/lib/workspace-api";
import {
  clearQuoteRecovery,
  quoteRecoveryKey,
  readQuoteRecovery,
} from "./quote-recovery";
import {
  SaveState,
  type QuoteInput,
  type QuoteAutosaveInitial,
  type WorkspaceQuote,
} from "./workspace.types";

const editable = (row: QuoteAutosaveInitial): QuoteInput =>
  SaveQuoteDtoSchema.parse({
    ...row,
    recipient: row.recipient ?? {
      name: "",
      email: "",
      address: "",
      phone: "",
      vatId: "",
    },
  });
const content = (value: QuoteInput) => JSON.stringify({ ...value, version: 0 });

// Mounted after hydration, so reading browser recovery does not change server HTML.
export function useQuoteAutosave(
  initial: QuoteAutosaveInitial,
  userId: string,
  options?: QuoteAutosaveOptions,
) {
  const cache = useQueryClient();
  const storageKey = quoteRecoveryKey(
    userId,
    initial.organizationId,
    initial.id,
  );
  const version = useRef(initial.version);
  const baseline = useRef(editable(initial));
  const inFlight = useRef(false);
  const exists = useRef(options?.persisted ?? true);
  const [persisted, setPersisted] = useState(options?.persisted ?? true);
  const [state, setState] = useState<SaveState>(SaveState.SAVED);
  const [latest, setLatest] = useState<WorkspaceQuote | null>(null);
  const [recovery, setRecovery] = useState<QuoteInput | null>(() => {
    try {
      const stored = SaveQuoteDtoSchema.safeParse(
        JSON.parse(readQuoteRecovery(storageKey) || "null"),
      );
      return stored.success &&
        content(stored.data) !== content(editable(initial))
        ? stored.data
        : null;
    } catch {
      return null;
    }
  });
  const form = useForm<QuoteInput>({
    resolver: zodResolver(SaveQuoteDtoSchema),
    defaultValues: editable(initial),
  });
  const dirty = form.formState.isDirty;
  const queryKey = ["workspace", initial.organizationId, "quote", initial.id];
  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (input: QuoteInput) => {
      let language = input.language;
      if (!exists.current) {
        if (!options?.create) throw new Error("Capture creation is required.");
        const created = await options.create(input);
        baseline.current = editable(created);
        exists.current = true;
        setPersisted(true);
        language = created.language;
        form.setValue("language", language, { shouldDirty: false });
      }
      return workspaceRequest(`quotes/${initial.id}`, QuoteResponseDtoSchema, {
        method: "PATCH",
        body: {
          ...changedFields({ ...input, language }, baseline.current),
          version: input.version,
        },
      });
    },
    retry: false,
  });

  const save = useCallback(
    async (options?: { resolveConflict?: boolean }) => {
      if (inFlight.current || recovery) return false;
      if (initial.project?.archived) return false;
      if (
        state === SaveState.CONFLICT &&
        (!options?.resolveConflict || !latest)
      )
        return false;
      if (!(await form.trigger()) || inFlight.current) return false;
      const input = SaveQuoteDtoSchema.parse({
        ...form.getValues(),
        version: version.current,
      });
      inFlight.current = true;
      setState(SaveState.SAVING);
      try {
        const wasPersisted = exists.current;
        const saved = await mutateAsync(input);
        baseline.current = editable(saved);
        version.current = saved.version;
        cache.setQueryData(
          ["workspace", initial.organizationId, "quote", initial.id],
          saved,
        );
        void cache.invalidateQueries({
          queryKey: ["workspace", initial.organizationId, "quotes"],
        });
        const compared = wasPersisted
          ? input
          : { ...input, language: saved.language };
        flushSync(() => {
          if (content(form.getValues()) === content(compared)) {
            form.reset(editable(saved));
            clearQuoteRecovery(storageKey);
          } else {
            form.setValue("version", saved.version, { shouldDirty: false });
          }
          setLatest(null);
          setState(SaveState.SAVED);
        });
        return true;
      } catch (error) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(input));
        } catch {
          /* Keep the failed save in the open editor. */
        }
        setState(
          error instanceof ApiError && error.status === 409
            ? SaveState.CONFLICT
            : SaveState.FAILED,
        );
        return false;
      } finally {
        inFlight.current = false;
      }
    },
    [
      cache,
      form,
      initial.id,
      initial.organizationId,
      initial.project?.archived,
      mutateAsync,
      recovery,
      storageKey,
      state,
      latest,
    ],
  );

  useEffect(() => {
    if (
      !dirty &&
      !recovery &&
      state !== SaveState.FAILED &&
      state !== SaveState.CONFLICT
    )
      return;
    const guard = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty, recovery, state]);

  function acceptServer(saved: WorkspaceQuote) {
    baseline.current = editable(saved);
    exists.current = true;
    setPersisted(true);
    version.current = saved.version;
    form.reset(editable(saved));
    cache.setQueryData(queryKey, saved);
    setState(SaveState.SAVED);
    clearQuoteRecovery(storageKey);
  }
  async function reload() {
    try {
      const saved = await workspaceRequest(
        `quotes/${initial.id}`,
        QuoteResponseDtoSchema,
      );
      acceptServer(saved);
    } catch (error) {
      if (!(
        error instanceof ApiError &&
        error.status === 404 &&
        !exists.current
      ))
        throw error;
      form.reset(editable(initial));
      setState(SaveState.SAVED);
    }
    setRecovery(null);
    setLatest(null);
    clearQuoteRecovery(storageKey);
  }
  async function reviewLatest() {
    const saved = await workspaceRequest(
      `quotes/${initial.id}`,
      QuoteResponseDtoSchema,
    );
    exists.current = true;
    setPersisted(true);
    version.current = saved.version;
    form.setValue("version", saved.version, { shouldDirty: false });
    setLatest(saved);
  }
  function restore() {
    if (!recovery) return;
    form.reset(
      { ...recovery, version: version.current },
      { keepDefaultValues: true },
    );
    setState(
      recovery.version === version.current
        ? SaveState.UNSAVED
        : SaveState.CONFLICT,
    );
    setRecovery(null);
  }
  const keepRecovery = useCallback(() => {
    if (recovery) return;
    const input = SaveQuoteDtoSchema.safeParse(form.getValues());
    if (!input.success) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(input.data));
    } catch {
      /* Browser storage is unavailable. */
    }
  }, [form, recovery, storageKey]);
  return {
    form,
    save,
    reload,
    reviewLatest,
    restore,
    keepRecovery,
    acceptServer,
    isPending,
    persisted,
    recovery,
    latest,
    state:
      (dirty || recovery) && state === SaveState.SAVED
        ? SaveState.UNSAVED
        : state,
    hasUnsaved:
      dirty ||
      Boolean(recovery) ||
      state === SaveState.FAILED ||
      state === SaveState.CONFLICT,
  };
}
