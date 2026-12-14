"use client";

import type { ComponentProps } from "react";
import { cn } from "cn";
import { SheetContent, SheetHeader } from "@/components/ui/sheet";

/** Scrollable editing surface shared by workspace create and edit forms. */
export function EditorSheetContent({
  className,
  ...props
}: ComponentProps<typeof SheetContent>) {
  return (
    <SheetContent
      className={cn(
        "gap-5 overflow-y-auto p-6 text-[13px]/relaxed data-[side=right]:w-full data-[side=right]:sm:max-w-xl",
        className,
      )}
      {...props}
    />
  );
}

export function EditorSheetHeader({
  className,
  ...props
}: ComponentProps<typeof SheetHeader>) {
  return <SheetHeader className={cn("p-0 pr-8", className)} {...props} />;
}
