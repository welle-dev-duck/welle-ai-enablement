"use client";

import { Toaster as Sonner } from "sonner";

import { useTheme } from "@/features/theme/client/theme";

export function Toaster() {
  const { resolved } = useTheme();

  return (
    <Sonner
      richColors
      theme={resolved}
      toastOptions={{
        style: {
          fontFamily: "var(--font-body)",
          borderRadius: "8px",
        },
      }}
    />
  );
}
