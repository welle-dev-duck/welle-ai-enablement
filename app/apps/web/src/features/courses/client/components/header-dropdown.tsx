"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function HeaderDropdown({
  className,
  trigger,
  children,
}: {
  className: string;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const element = menu.current!;
    const dismiss = (event: Event) => {
      if (element.open && !element.contains(event.target as Node))
        element.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  return (
    <details
      className={className}
      name="header-menu"
      onToggle={(event) => setOpen(event.currentTarget.open)}
      onClick={(event) => {
        if ((event.target as Element).closest("a, button"))
          event.currentTarget.open = false;
      }}
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      {trigger}
      {open && children}
    </details>
  );
}
