import { expect, type Page, type Browser } from "@playwright/test";
import { courses } from "./course-login";
import { PNG } from "pngjs";
import jsQR from "jsqr";
export async function verifyCertificate(page: Page, browser: Browser) {
  const card = page.locator(".certificate").first();
  const link = await card
    .getByRole("link", { name: "Hitelesítés" })
    .getAttribute("href");
  const download = page.waitForEvent("download");
  await card.getByRole("link", { name: "Tanúsítvány letöltése" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toContain("welle-");
  const { pdf } = await import("pdf-to-img");
  const doc = await pdf(await file.path(), { scale: 2 });
  let url;
  try {
    expect(doc.length).toBe(1);
    const { data, width, height } = PNG.sync.read(await doc.getPage(1));
    url = jsQR(new Uint8ClampedArray(data), width, height)?.data;
    expect(url).toBe(courses + link);
  } finally {
    await doc.destroy();
  }
  const visitor = await browser.newPage();
  try {
    await visitor.goto(url!);
    await expect(
      visitor.getByRole("heading", { name: "Érvényes tanúsítvány" }),
    ).toBeVisible();
    await expect(visitor.getByText("Test Estimator")).toBeVisible();
    await expect(visitor.locator("main")).not.toContainText("@");
    await visitor.goto(courses + "/courses/verify/invalid");
    await expect(
      visitor.getByRole("heading", { name: "Érvénytelen tanúsítvány" }),
    ).toBeVisible();
  } finally {
    await visitor.close();
  }
}
