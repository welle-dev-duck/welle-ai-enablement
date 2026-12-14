"use client";
import { useEffect, useId } from "react";
import { toast } from "sonner";

export function ErrorToast({ message }: { message: string }) {
  const id = useId();
  useEffect(() => {
    toast.error(message, { id });
    return () => {
      toast.dismiss(id);
    };
  }, [id, message]);
  return null;
}
