import { randomUUIDv7 } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-error";
import { uploadBrandingLogo } from "./branding-api";

const file = new File([new Uint8Array([0, 1, 2])], "logo.png", {
  type: "image/png",
});
const uploadTarget = {
  expires_at: "2027-01-01T12:00:00Z",
  headers: { "content-type": "image/png" },
  method: "PUT",
  upload_intent_id: randomUUIDv7(),
  url: "https://storage.example.test/upload",
};

describe("uploadBrandingLogo", () => {
  it("uploads using a valid target and propagates the cancellation signal", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(uploadTarget))
      .mockResolvedValueOnce(new Response());
    vi.stubGlobal("fetch", fetch);
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:logo-preview");
    const signal = new AbortController().signal;

    await expect(uploadBrandingLogo(file, signal)).resolves.toEqual({
      uploadIntentId: uploadTarget.upload_intent_id,
      previewUrl: "blob:logo-preview",
    });
    expect(fetch).toHaveBeenNthCalledWith(
      1,
      "/api/brandings/logo/upload-url",
      expect.objectContaining({ method: "POST", signal }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      uploadTarget.url,
      expect.objectContaining({
        method: "PUT",
        headers: uploadTarget.headers,
        body: file,
        signal,
      }),
    );
  });

  it.each([
    { method: "DELETE" },
    { url: "/api/brandings" },
    { url: "ftp://example.test/" },
  ])(
    "rejects malformed success data before issuing the upload (%j)",
    async (badFields) => {
      const fetch = vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({ ...uploadTarget, ...badFields }),
        );
      vi.stubGlobal("fetch", fetch);

      await expect(uploadBrandingLogo(file)).rejects.toMatchObject({
        name: "ZodError",
      });
      expect(fetch).toHaveBeenCalledTimes(1);
    },
  );

  it("preserves API errors and abort reasons", async () => {
    const cancelled = new DOMException("Request cancelled", "AbortError");
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ message: "Forbidden" }, { status: 403 }),
      )
      .mockRejectedValueOnce(cancelled);
    vi.stubGlobal("fetch", fetch);

    await expect(uploadBrandingLogo(file)).rejects.toBeInstanceOf(ApiError);
    await expect(
      uploadBrandingLogo(file, AbortSignal.abort(cancelled)),
    ).rejects.toBe(cancelled);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
