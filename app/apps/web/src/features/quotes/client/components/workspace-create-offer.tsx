"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CalculationCreationSheet } from "./calculation-creation-sheet";

export function WorkspaceCreateOffer({ className }: { className?: string }) {
  const t = useTranslations("quotes");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className={className}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Plus aria-hidden="true" />
        {t("captureTitle")}
      </Button>
      <CalculationCreationSheet
        open={open}
        onClose={() => setOpen(false)}
        onCreated={() => setOpen(false)}
      />
    </>
  );
}
