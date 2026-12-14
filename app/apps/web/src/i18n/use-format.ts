"use client";
import { useFormatter } from "next-intl";

export function useFormat() {
  const format = useFormatter();
  return {
    money: (value: number, currency = "EUR") =>
      Number.isFinite(value)
        ? format.number(value, { style: "currency", currency })
        : "—",
    number: (value: number) =>
      Number.isFinite(value)
        ? format.number(value, { maximumFractionDigits: 3 })
        : "—",
    date: (value: string | Date) =>
      format.dateTime(new Date(value), { dateStyle: "medium" }),
    dateTime: (value: string | Date) =>
      format.dateTime(new Date(value), {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    month: (value: number) =>
      format.dateTime(new Date(Date.UTC(2000, value - 1, 1)), {
        month: "long",
        timeZone: "UTC",
      }),
  };
}
