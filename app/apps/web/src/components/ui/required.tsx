import { cn } from "@/lib/utils";

export function Required({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {text}
      <span className="text-destructive" aria-hidden="true">
        *
      </span>
    </span>
  );
}
