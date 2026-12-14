"use client";

import { useRouter } from "next/navigation";
import { CalculationCreationSheet } from "@/features/quotes/client/components/calculation-creation-sheet";
import { WorkspaceOffers } from "@/features/quotes/client/components/workspace-offers";

export default function NewQuotePage() {
  const router = useRouter();
  return (
    <>
      <WorkspaceOffers />
      <CalculationCreationSheet
        open
        onClose={() => router.replace("/app/quotes")}
      />
    </>
  );
}
