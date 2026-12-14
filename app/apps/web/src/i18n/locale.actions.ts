"use server";

import { cookies } from "next/headers";
import { localeCookie, resolveLocale, type Locale } from "./locale.types";

export async function setLocaleCookie(locale: Locale) {
  (await cookies()).set(localeCookie, resolveLocale(locale), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
