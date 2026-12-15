"use client";
import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { useT } from "@/i18n/use-t";
import type { ApiSchema } from "@/lib/api.types";

export function MaterialBlock({
  block,
}: {
  block: ApiSchema<"LessonBlockDto">;
}) {
  const t = useT();
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const { kind, text, url, filename } = block;
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  async function download() {
    if (!url || !filename) {
      setFailed(true);
      return;
    }
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const href = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = href;
      link.download = filename;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 30000);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className="material">
      {kind === "video" && (
        <>
          <video
            controls
            preload="metadata"
            playsInline
            aria-label={text}
            src={url}
            onError={() => setFailed(true)}
            onCanPlay={() => setFailed(false)}
          />
          <small>{text}</small>
        </>
      )}
      {kind === "prompt" && (
        <>
          <pre>{text}</pre>
          <button
            type="button"
            className="textButton"
            onClick={() => void copy()}
          >
            <Copy size={17} />
            {copied ? t("courses.copied") : t("courses.copyPrompt")}
          </button>
        </>
      )}
      {kind === "download" && (
        <button type="button" className="cta" onClick={() => void download()}>
          <Download size={18} />
          {text}
        </button>
      )}
      {failed && (
        <p role="alert">
          {kind === "prompt"
            ? t("courses.copyFailed")
            : t("courses.unavailable")}
        </p>
      )}
    </div>
  );
}
