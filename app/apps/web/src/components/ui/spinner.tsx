"use client";
import { useT } from "@/i18n/use-t";
import { cn } from "cn";
import { SpinnerIcon } from "@phosphor-icons/react";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const t = useT();
  return (
    <SpinnerIcon
      data-slot="spinner"
      role="status"
      aria-label={t("app.common.interface.loading")}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
