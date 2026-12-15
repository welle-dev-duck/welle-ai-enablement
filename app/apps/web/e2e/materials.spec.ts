import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("play private media, copy a multiline prompt and download a worksheet", async ({
  page,
  request,
  context,
}) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(12000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: courses,
  });
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.104" });
    await page.goto(courses + "/courses/llm-fundamentals");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    const article = page.getByRole("article");
    const video = article.locator("video").first();
    await video.scrollIntoViewIfNeeded();
    await video.evaluate((v: HTMLVideoElement) => v.play());
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0.1);
    await article
      .getByRole("button", { name: "Prompt másolása" })
      .first()
      .click();
    await expect(
      article.getByRole("button", { name: "Kimásolva", exact: true }),
    ).toBeVisible();
    const prompt = await article.locator("pre").first().innerText();
    expect(prompt).toContain("\n");
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    // Windows uses CRLF on the system clipboard. Preserve the blank lines.
    expect(clipboard.replaceAll("\r\n", "\n")).toBe(prompt);
    const button = article
      .getByRole("button", { name: /Munkalap letöltése/ })
      .first();
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      button.click(),
    ]);
    expect(file.suggestedFilename()).toBe("megbeszeles-munkalap.txt");
    expect(await file.failure()).toBeNull();
    await page.route("**/materials/**", (r) => r.fulfill({ status: 410 }));
    await button.click();
    await expect(article.getByRole("alert")).toContainText("nem érhető el");
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
