import {
  take,
  engineeringAnswers,
  goToEngineeringLesson,
} from "./engineering-progress";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("retry the last project and submit the original post-assessment", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 135 : 134;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "ai-engineering-crash-course";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    await expect(page.locator(".lessonPlayer h1")).toHaveText("Merre tartunk");
    await goToEngineeringLesson(page, 61);
    const lab = page
      .locator(".practice")
      .filter({ hasText: "Záróprojekt" })
      .first();
    for (const i of [0, 2]) {
      await lab.getByRole("radio").nth(i).check();
      await lab.getByRole("button", { name: "Ellenőrzés" }).click();
      await expect(lab).toContainText(
        i === 0 ? "Próbáld újra!" : "Minden ellenőrzés sikerült.",
      );
    }
    await take(page, "final", engineeringAnswers);
    await page.reload();
    const panel = page.locator('[data-assessment="final"]');
    await panel.locator("summary").click();
    await expect(panel.locator("fieldset")).toHaveCount(20);
    await expect(panel.locator(".attempt").first()).toContainText("100%");
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
