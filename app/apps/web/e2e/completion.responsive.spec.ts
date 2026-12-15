import { assertNotice } from "./inbox";
import {
  finishEngineeringMilestones,
  openChapterQuiz,
  returnToLesson,
  take,
  engineeringAnswers,
} from "./engineering-progress";
import { verifyCertificate } from "./verify-certificate";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("qualify under different rules for two courses", async ({
  page,

  browser,
  request,
}, info) => {
  test.setTimeout(160000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  const buyer = await browser.newPage();
  const second = await browser.newPage();
  try {
    const client = info.project.name === "mobile-chromium" ? 123 : 122;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "llm-fundamentals";
    await page.goto(courses + "/courses/" + slug);
    await expect(page.getByText("24 lecke · Teljes tananyag")).toBeVisible();
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    for (const engineering of [false, true]) {
      if (engineering) {
        await buyer.setExtraHTTPHeaders({
          "X-Forwarded-For": "198.19.190." + (client + 14),
        });
        await buyer.goto(courses + "/courses/ai-engineering-crash-course");
        await expect(
          buyer.getByText("61 lecke · Teljes tananyag"),
        ).toBeVisible();
        await buyer.getByRole("checkbox").check();
        await buyer
          .getByRole("link", { name: "Belépés a vásárláshoz" })
          .click();
        await login(buyer, fixture.owner.email, request);
        await buyer
          .getByRole("button", { name: "Vásárlás szimulálása" })
          .click();
        await page.goto(
          await buyer.getByLabel("Aktiválási hivatkozás").inputValue(),
        );
        await page.getByRole("button", { name: "Kurzus aktiválása" }).click();
      }
      if (engineering) await finishEngineeringMilestones(page);
      const progress = page.locator(".requirements");
      await expect(progress).toContainText("Záróvizsga");
      if (!engineering) {
        await take(page, "final", [1, 0, 1, 1, 0]);
        await page.getByRole("button", { name: "Lecke befejezése" }).click();
      }
      await expect(progress).toContainText(
        engineering ? "Gyakorlat" : "Fejezetzáró kvíz",
      );
      await expect(progress).not.toContainText("Kurzus teljesítve");
      if (engineering) {
        const final = page.locator('[data-assessment="final"]');
        await expect(final).toHaveCount(0);
        await openChapterQuiz(page);
        await expect(final).toHaveCount(0);
        await take(
          page,
          "quiz",
          [0, 3, 0, 1, 0, 0, 1, 3, 2, 0, 0, 0, 1, 0, 3, 1, 1, 2, 1, 2, 0, 0, 0],
        );
        await expect(final).toBeVisible();
        await take(page, "final", engineeringAnswers);
        await page.reload();
        await final.locator("summary").click();
        await expect(final.locator("fieldset")).toHaveCount(20);
        await expect(final.locator(".attempt").first()).toContainText("100%");
        await returnToLesson(page);
      } else {
        await take(page, "quiz", [1]);
        await expect(progress).not.toContainText("Kurzus teljesítve");
        await take(page, "quiz", [0], 5);
      }
      await expect(progress).toContainText("Kurzus teljesítve");
      await page.locator("summary", { hasText: "Fiókom" }).click();
      await page.getByRole("link", { name: "Tanúsítványaim" }).click();
      await expect(
        page.getByText("Kurzus teljesítve", { exact: false }),
      ).toHaveCount(engineering ? 2 : 1);
      const done = await assertNotice(
        page,
        request,
        fixture.newcomer.email,
        "Kurzus teljesítve",
      );
      await expect(page.locator("#certificates h2")).toHaveText(
        "Kurzus teljesítve",
      );
      await expect(page.locator(".certificate")).toHaveCount(1);
      const issued = await assertNotice(
        page,
        request,
        fixture.newcomer.email,
        "Elkészült a tanúsítványod",
      );
      expect(issued).toBe(done.replace("completion=", "certificate="));
      await expect(page).toHaveURL(issued);
      await verifyCertificate(page, browser);
      if (!engineering) {
        await second.setExtraHTTPHeaders({
          "X-Forwarded-For": "198.19.190." + (client + 16),
        });
        await second.goto(courses + "/library");
        await login(second, fixture.newcomer.email, request, 1);
        await second.locator(".courseCard").first().click();
        await expect(second.locator(".requirements")).toContainText(
          "Kurzus teljesítve",
        );
        await expect(
          second.getByText("Lecke teljesítve", { exact: true }),
        ).toBeVisible();
      }
    }
  } finally {
    await buyer.close();
    await second.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
