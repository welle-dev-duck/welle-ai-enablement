"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  EditorSheetContent,
  EditorSheetHeader,
} from "@/components/ui/editor-sheet";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  CaptureIntentResponseDtoSchema,
  CreateQuoteDtoSchema,
  QuoteResponseDtoSchema,
} from "@/generated/api.schemas";
import { workspaceRequest } from "@/lib/workspace-api";

export function CalculationCreationSheet({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const t = useTranslations("quotes");
  const s = useTranslations("starter");
  const router = useRouter();
  const cache = useQueryClient();
  const capture = useRef<Promise<
    z.infer<typeof CaptureIntentResponseDtoSchema>
  > | null>(null);
  const form = useForm({
    resolver: zodResolver(CreateQuoteDtoSchema),
    defaultValues: { title: "", description: "" },
  });
  const create = useMutation({
    mutationFn: async (body: z.infer<typeof CreateQuoteDtoSchema>) => {
      capture.current ??= workspaceRequest(
        "quotes/capture-intent",
        CaptureIntentResponseDtoSchema,
      ).catch((error: unknown) => {
        capture.current = null;
        throw error;
      });
      const { id, credential } = await capture.current;
      return workspaceRequest("quotes", QuoteResponseDtoSchema, {
        method: "POST",
        body: { ...body, captureId: id, captureCredential: credential },
      });
    },
    onSuccess: (quote) => {
      capture.current = null;
      form.reset();
      onCreated?.();
      void cache.invalidateQueries({
        queryKey: ["workspace", quote.organizationId],
      });
      router.push(`/app/quotes/${quote.id}/edit`);
    },
    retry: false,
  });

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next && !create.isPending) {
          capture.current = null;
          form.reset();
          create.reset();
          onClose();
        }
      }}
    >
      <EditorSheetContent showCloseButton={!create.isPending}>
        <EditorSheetHeader>
          <SheetTitle>{t("captureTitle")}</SheetTitle>
          <SheetDescription>{s("quoteDescription")}</SheetDescription>
        </EditorSheetHeader>
        <form
          className="space-y-5"
          onSubmit={form.handleSubmit((body) => create.mutate(body))}
        >
          <Field data-invalid={Boolean(form.formState.errors.title)}>
            <FieldLabel htmlFor="calculation-title">{s("title")}</FieldLabel>
            <Input
              id="calculation-title"
              maxLength={200}
              disabled={create.isPending}
              {...form.register("title")}
            />
            <FieldError errors={[form.formState.errors.title]} />
          </Field>
          <Field data-invalid={Boolean(form.formState.errors.description)}>
            <FieldLabel htmlFor="calculation-description">
              {s("notes")}
            </FieldLabel>
            <Textarea
              id="calculation-description"
              maxLength={20000}
              className="min-h-40"
              disabled={create.isPending}
              {...form.register("description")}
            />
            <FieldError errors={[form.formState.errors.description]} />
          </Field>
          {create.error && (
            <p role="alert" className="text-sm text-destructive">
              {t("requestError")}
            </p>
          )}
          <Button type="submit" disabled={create.isPending}>
            {s("createQuote")}
          </Button>
        </form>
      </EditorSheetContent>
    </Sheet>
  );
}
