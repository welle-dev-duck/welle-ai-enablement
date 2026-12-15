"use client";
import { useRef, useSyncExternalStore } from "react";
import { OtpPolicy } from "../shared/auth-flow.types";

export function useOtpCountdown(email: string, purpose: string) {
  const key = `welle:otp:${purpose}:${email.trim().toLowerCase()}`;
  const fallback = useRef(0);
  const remaining = useSyncExternalStore(
    (notify) => {
      const timer = window.setInterval(notify, 1000);
      window.addEventListener(OtpPolicy.COUNTDOWN_EVENT, notify);
      return () => {
        window.clearInterval(timer);
        window.removeEventListener(OtpPolicy.COUNTDOWN_EVENT, notify);
      };
    },
    () => {
      try {
        const deadline = Number(sessionStorage.getItem(key) || 0);
        return Number.isFinite(deadline)
          ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
          : 0;
      } catch {
        return Math.max(0, Math.ceil((fallback.current - Date.now()) / 1000));
      }
    },
    () => 0,
  );
  const update = (deadline: number) => {
    fallback.current = deadline;
    try {
      if (deadline === 0) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, String(deadline));
    } catch {
      /* The in-memory countdown still works without browser storage. */
    }
    window.dispatchEvent(new Event(OtpPolicy.COUNTDOWN_EVENT));
  };
  return {
    remaining,
    restart: () => update(Date.now() + OtpPolicy.RESEND_SECONDS * 1000),
    clear: () => update(0),
  };
}
