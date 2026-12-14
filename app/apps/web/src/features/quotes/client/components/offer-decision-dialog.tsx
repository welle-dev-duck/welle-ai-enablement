"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ErrorToast } from "@/components/ui/error-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function OfferDecisionDialog({
  accepting,
  onDecide,
}: {
  accepting: boolean;
  onDecide: (name: string, reason: string) => Promise<void>;
}) {
  const t = useTranslations("publication");
  const [open, setOpen] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const decision = useMutation({
    mutationFn: ({ name, reason }: { name: string; reason: string }) =>
      onDecide(name, reason),
    onSuccess: () => setOpen(false),
    retry: false,
  });
  const action = t(accepting ? "accept" : "decline");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (decision.isPending) return;
        if (next) decision.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger
        aria-label={action}
        render={
          <Button
            variant={accepting ? "default" : "outline"}
            className="px-2.5 sm:px-3.5"
          />
        }
      >
        <span className="sm:hidden">
          {t(accepting ? "acceptShort" : "declineShort")}
        </span>
        <span className="hidden sm:inline">{action}</span>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-md"
        showCloseButton={!decision.isPending}
      >
        <DialogHeader>
          <DialogTitle>{action}</DialogTitle>
          <DialogDescription>{t("decisionDescription")}</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (decision.isPending) return;
            const data = new FormData(event.currentTarget);
            const name = String(data.get("name") ?? "").trim();
            if (!name) {
              nameInput.current?.setCustomValidity(t("nameRequired"));
              nameInput.current?.reportValidity();
              return;
            }
            decision.mutate({
              name,
              reason: String(data.get("reason") ?? "").trim(),
            });
          }}
        >
          <label className="block space-y-1.5">
            <span className="font-medium">{t("name")}</span>
            <Input
              ref={nameInput}
              name="name"
              autoComplete="name"
              maxLength={200}
              required
              readOnly={decision.isPending}
              onChange={(event) => event.currentTarget.setCustomValidity("")}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="font-medium">{t("reason")}</span>
            <Textarea
              name="reason"
              rows={4}
              className="min-h-24"
              maxLength={1000}
              readOnly={decision.isPending}
            />
          </label>
          {decision.isError && <ErrorToast message={t("decisionError")} />}
          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={decision.isPending}
                />
              }
            >
              {t("cancel")}
            </DialogClose>
            <Button
              type="submit"
              variant={accepting ? "default" : "destructive"}
              disabled={decision.isPending}
            >
              {t(accepting ? "confirmAccept" : "confirmDecline")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
