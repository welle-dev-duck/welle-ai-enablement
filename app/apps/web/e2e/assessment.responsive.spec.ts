import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("try a diagnostic and quiz then fail and pass a final with visible history", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 121 : 120;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "llm-fundamentals";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    for (const [kind, answers] of [
      ["diagnostic", [0]],
      ["quiz", [1]],
      ["final", [0, 0, 0, 0, 0]],
    ] as const) {
      const panel = page.locator('[data-assessment="' + kind + '"]').first();
      await panel.locator("summary").click();
      for (const [i, n] of answers.entries())
        await panel
          .locator("fieldset")
          .nth(i)
          .getByRole("radio")
          .nth(n)
          .check();
      await panel.getByRole("button", { name: "Válaszok beküldése" }).click();
      await expect(panel.locator(".attempt")).toHaveCount(1);
    }
    const final = page.locator('[data-assessment="final"]');
    await expect(final).toContainText("Sikertelen");
    await expect(final).toContainText("80%");
    for (const [i, n] of [1, 0, 1, 1, 0].entries())
      await final.locator("fieldset").nth(i).getByRole("radio").nth(n).check();
    await final.getByRole("button", { name: "Válaszok beküldése" }).click();
    await expect(final.locator(".attempt")).toHaveCount(2);
    await expect(final.locator(".attempt").first()).toContainText("100%");
    await page.reload();
    await final.locator("summary").click();
    await expect(final.locator(".attempt")).toHaveCount(2);
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
