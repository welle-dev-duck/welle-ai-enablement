import Image from "next/image";
import { cn } from "@/lib/utils";
import { appName } from "@/lib/app-identity";

export function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      src="/assets/welle.svg"
      alt=""
      width={32}
      height={28}
      className={className}
    />
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-heading text-[19px] font-extrabold leading-tight tracking-tight text-primary",
        className,
      )}
    >
      <BrandMark />
      <span>{appName}</span>
    </span>
  );
}
