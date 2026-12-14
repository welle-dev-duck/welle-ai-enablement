"use client";
import { useT } from "@/i18n/use-t";

import { useEffect, useId, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
const DEFAULT_MAX_IMAGE_BYTES = 2_000_000;

export function ImageCropDialog<T>({
  aspect = 1,
  cropShape = "round",
  maxBytes = DEFAULT_MAX_IMAGE_BYTES,
  open,
  onOpenChange,
  onUpload,
  onUploaded,
  title = "Image",
}: {
  aspect?: number;
  cropShape?: "rect" | "round";
  maxBytes?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (file: Blob) => Promise<T>;
  onUploaded: (result: T) => void;
  title?: string;
}) {
  const t = useT();
  const fileInputId = useId();
  const [source, setSource] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState<Area | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source);
    },
    [source],
  );

  function close(next: boolean) {
    if (!next) {
      reset();
    }
    onOpenChange(next);
  }

  function reset() {
    if (source) {
      URL.revokeObjectURL(source);
    }
    setSource(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setPixels(null);
    setDragging(false);
    setPending(false);
  }

  function choose(file: File | undefined) {
    if (!file) {
      return;
    }

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error(t("app.common.interface.usePngJpegOr"), { id: "photo" });
      return;
    }

    if (file.size > maxBytes) {
      toast.error(
        t("app.common.interface.imageMustOrSmaller", {
          size: formatBytes(maxBytes),
        }),
        {
          id: "image-crop",
        },
      );
      return;
    }

    if (source) {
      URL.revokeObjectURL(source);
    }

    setSource(URL.createObjectURL(file));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }

  async function save() {
    if (!source || !pixels) {
      return;
    }

    setPending(true);

    try {
      const blob = await cropToBlob(source, pixels);
      if (blob.size > maxBytes) {
        toast.error(
          t("app.common.interface.imageMustOrSmaller", {
            size: formatBytes(maxBytes),
          }),
          {
            id: "image-crop",
          },
        );
        setPending(false);
        return;
      }

      const result = await onUpload(blob);
      onUploaded(result);
      close(false);
    } catch (error) {
      toast.error(
        t.dynamic(
          error instanceof Error
            ? error.message
            : "app.common.interface.couldNotUploadImage",
        ),
        { id: "image-crop" },
      );
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className={aspect > 1 ? "sm:max-w-2xl" : "sm:max-w-md"}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {source ? (
          <div className="flex flex-col gap-4">
            <div
              className="relative overflow-hidden rounded-md bg-muted"
              style={{ aspectRatio: aspect }}
            >
              <Cropper
                image={source}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                cropShape={cropShape}
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, area) => setPixels(area)}
              />
            </div>
            <Slider
              min={1}
              max={3}
              step={0.01}
              value={[zoom]}
              onValueChange={(value) =>
                setZoom(Array.isArray(value) ? (value[0] ?? 1) : value)
              }
            />
          </div>
        ) : (
          <button
            type="button"
            className={`flex min-h-48 cursor-pointer items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground ${dragging ? "bg-muted" : ""}`}
            style={{ aspectRatio: aspect }}
            onClick={() => document.getElementById(fileInputId)?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              choose(event.dataTransfer.files[0]);
            }}
          >
            {t("app.common.interface.dropImageOrChoose")}
          </button>
        )}
        <input
          id={fileInputId}
          className="sr-only"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <DialogFooter>
          {source ? (
            <Button
              type="button"
              variant="ghost"
              disabled={pending}
              onClick={reset}
            >
              {t("app.common.interface.chooseAnother")}
            </Button>
          ) : null}
          <Button
            type="button"
            disabled={!source || !pixels || pending}
            onClick={() => void save()}
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {t("app.common.actions.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function cropToBlob(source: string, pixels: Area) {
  return new Promise<Blob>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = pixels.width;
      canvas.height = pixels.height;
      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("app.common.interface.couldNotUploadImage"));
        return;
      }

      context.drawImage(
        image,
        pixels.x,
        pixels.y,
        pixels.width,
        pixels.height,
        0,
        0,
        pixels.width,
        pixels.height,
      );

      canvas.toBlob(
        (webp) => {
          if (webp) {
            resolve(webp);
            return;
          }

          canvas.toBlob(
            (jpeg) => {
              if (!jpeg) {
                reject(new Error("app.common.interface.couldNotUploadImage"));
                return;
              }
              resolve(jpeg);
            },
            "image/jpeg",
            0.9,
          );
        },
        "image/webp",
        0.9,
      );
    };
    image.onerror = () =>
      reject(new Error("app.common.interface.couldNotUploadImage"));
    image.src = source;
  });
}

function formatBytes(bytes: number) {
  return `${Math.round(bytes / 1_000_000)} MB`;
}
