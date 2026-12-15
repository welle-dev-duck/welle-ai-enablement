import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("enter the optional chapter, revisit a lesson and practice context choices", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 133 : 132;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "ai-engineering-crash-course";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    await expect(page.locator(".lessonPlayer h1")).toHaveText("Merre tartunk");
    const jump = async (title: string) => {
      await page.getByRole("link", { name: "Összes fejezet" }).click();
      await page
        .getByRole("searchbox", { name: "Keresés a leckékben" })
        .fill(title);
      await page
        .locator(".lessonList")
        .getByRole("link", { name: new RegExp(title) })
        .first()
        .click();
      await expect(page.locator(".lessonPlayer h1")).toHaveText(title);
    };
    await jump("Subagentek");
    await page.getByRole("button", { name: "Lecke befejezése" }).click();
    await expect(
      page.getByText("Lecke teljesítve", { exact: true }),
    ).toBeVisible();
    const address = page.url();
    await page.getByRole("link", { name: "Következő lecke" }).click();
    await expect(page.locator(".lessonPlayer h1")).toHaveText("Bevezető");
    await jump("Engedélyek");
    await page.getByRole("link", { name: "Következő lecke" }).click();
    await expect(page.locator(".lessonPlayer h1")).toHaveText(
      "A kiinduló kontextusod",
    );
    await page.getByRole("link", { name: "Következő lecke" }).click();
    const task = page
      .locator(".practice")
      .filter({ hasText: "Melyik eredményt tartanád meg" });
    await task.getByRole("radio").nth(1).check();
    await task.getByRole("button", { name: "Ellenőrzés" }).click();
    await expect(task).toContainText("Minden ellenőrzés sikerült.");
    await page
      .locator(".passages details")
      .filter({ hasText: "settings.json" })
      .first()
      .locator("summary")
      .click();
    await page.goto(address);
    await expect(
      page.getByText("Lecke teljesítve", { exact: true }),
    ).toBeVisible();
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
