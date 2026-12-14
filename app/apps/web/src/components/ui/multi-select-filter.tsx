"use client";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
export function MultiSelectFilter({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            type="button"
            aria-label={label}
            className="h-[42px] justify-between"
          />
        }
      >
        {value.length
          ? options
              .filter((option) => value.includes(option.value))
              .map((option) => option.label)
              .join(", ")
          : label}
        <ChevronDown className="size-4" />
      </PopoverTrigger>
      <PopoverContent className="min-w-48" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            type="button"
            role="checkbox"
            aria-checked={value.includes(option.value)}
            key={option.value}
            className="flex items-center gap-2 rounded px-2 py-2 text-left hover:bg-muted"
            onClick={() =>
              onChange(
                value.includes(option.value)
                  ? value.filter((item) => item !== option.value)
                  : [...value, option.value],
              )
            }
          >
            <span className="grid size-4 place-items-center rounded border">
              {value.includes(option.value) && <Check className="size-3" />}
            </span>
            {option.label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
