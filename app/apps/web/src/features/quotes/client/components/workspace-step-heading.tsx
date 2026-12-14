import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function WorkspaceStepHeading({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-start gap-4", className)}>
      <div className="min-w-0 flex-[1_1_16rem]">
        <h1 className="font-heading text-[28px] font-semibold tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
        {children}
      </div>
    </header>
  );
}
