"use client";
import { useT } from "@/i18n/use-t";

import { useId } from "react";
import { HexColorPicker } from "react-colorful";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function ColorPicker({
  value,
  onChange,
  label,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  disabled?: boolean;
}) {
  const t = useT();
  const id = useId();
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="size-10 shrink-0 p-1.5"
              disabled={disabled}
              aria-label={t("app.common.interface.chooseColor", { label })}
            />
          }
        >
          <span
            className="size-full rounded-sm border"
            style={{ backgroundColor: valid ? value : "#ffffff" }}
          />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-3">
          <p className="mb-3 text-sm font-medium">
            {label} {t("app.common.interface.color")}
          </p>
          <HexColorPicker
            color={valid ? value : "#ffffff"}
            onChange={onChange}
          />
        </PopoverContent>
      </Popover>
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="sr-only">
          {label} {t("app.common.interface.hexColor")}
        </label>
        <Input
          id={id}
          placeholder="#245542"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-invalid={!valid}
          aria-describedby={!valid ? `${id}-error` : undefined}
          pattern="#[0-9a-fA-F]{6}"
          maxLength={7}
          required
          spellCheck={false}
          className="font-mono"
        />
        {!valid && (
          <p id={`${id}-error`} className="mt-1 text-xs text-destructive">
            {t("app.common.interface.useSixDigitHex")}
          </p>
        )}
      </div>
    </div>
  );
}
