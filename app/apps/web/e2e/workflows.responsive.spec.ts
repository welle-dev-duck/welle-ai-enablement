import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("review a proposed action, copy a workflow and retry the final", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 129 : 128;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "llm-fundamentals";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"], {
        origin: courses,
      });
    await expect(page).toHaveURL(/\/learn\//);
    await expect(page.locator(".lessonPlayer h1")).toBeVisible();
    const toggle = page.getByRole("button", { name: "Tartalomjegyzék" });
    if (await toggle.isVisible()) await toggle.click();
    await page.getByRole("link", { name: /Levélből választervezet/ }).click();
    // The previous lesson also offers approval and copying while navigation is pending.
    await expect(
      page.getByRole("heading", { level: 1, name: "Levélből választervezet" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Elutasítás" }).click();
    await expect(page.locator('[data-demo="approval"]')).toContainText(
      "elutasítottad",
    );
    await page.getByRole("button", { name: "Prompt másolása" }).click();
    await expect(
      page.getByRole("button", { name: "Kimásolva", exact: true }),
    ).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "választervezet",
    );
    const panel = page.locator('[data-assessment="final"]');
    await panel.locator("summary").click();
    for (const [i, set] of [
      [0, 0, 0, 0, 0],
      [1, 0, 1, 1, 0],
    ].entries()) {
      for (const [q, n] of set.entries())
        await panel
          .locator("fieldset")
          .nth(q)
          .getByRole("radio")
          .nth(n)
          .check();
      await panel.getByRole("button", { name: "Válaszok beküldése" }).click();
      await expect(panel.locator(".attempt").first()).toContainText(
        i === 0 ? "Sikertelen" : "100%",
      );
    }
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
