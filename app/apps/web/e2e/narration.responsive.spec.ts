import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("listen, seek, change voice within a sentence and resume on a second device", async ({
  page,
  browser,
  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  const next = await browser.newPage({ viewport: info.project.use.viewport });
  next.setDefaultTimeout(11000);
  try {
    const client = info.project.name === "mobile-chromium" ? 107 : 105;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    await next.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + (client + 1),
    });
    const slug = "ai-engineering-crash-course";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    const audio = page.locator("audio");
    await page.getByRole("button", { name: "Felolvasás indítása" }).click();
    await expect
      .poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime))
      .toBeGreaterThan(0.25);
    await page
      .getByRole("button", { name: "Felolvasás szüneteltetése" })
      .click();
    await page.getByLabel("Lejátszási sebesség").selectOption("1.5");
    await audio.evaluate((a: HTMLAudioElement) => {
      a.currentTime = 11.5;
    });
    await expect(page.locator("mark")).toHaveText(/coding agent/);
    const saved = page.waitForResponse(
      (r) =>
        r.url().endsWith("/playback") &&
        r.request().method() === "PUT" &&
        r.request().postDataJSON().voice === "mb",
    );
    await page.getByLabel("Felolvasó hang").selectOption("mb");
    expect((await saved).ok()).toBe(true);
    await expect(page.locator("mark")).toHaveText(/coding agent/);
    await next.goto(courses + "/library");
    await login(next, fixture.newcomer.email, request, 1);
    await next
      .getByRole("link", { name: /AI Engineering Crash Course/ })
      .click();
    await expect(next.getByLabel("Felolvasó hang")).toHaveValue("mb");
    await expect(next.getByLabel("Lejátszási sebesség")).toHaveValue("1.5");
    await expect(next.locator("mark")).toHaveText(/coding agent/);
    await expect
      .poll(() =>
        next.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime),
      )
      .toBeGreaterThan(2);
    await next.getByRole("link", { name: "Következő lecke" }).click();
    await expect(next.locator("audio")).toHaveCount(1);
    await expect(next.locator("blockquote")).toBeVisible();
    await next.getByRole("link", { name: "Előző lecke" }).click();
    await expect(next.locator(".transcript h1")).toHaveText("Merre tartunk");
    await expect
      .poll(() =>
        next.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime),
      )
      .toBeGreaterThan(2);
    await expect(next.locator(".engineeringHeader")).toBeInViewport({
      ratio: 1,
    });
    await expect(next.locator(".transcript mark")).toHaveCount(0);
    await next.getByRole("button", { name: "Felolvasás indítása" }).click();
    await expect(next.locator(".transcript mark")).toBeVisible();
  } finally {
    await next.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
