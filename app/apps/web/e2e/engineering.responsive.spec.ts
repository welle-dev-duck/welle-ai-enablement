import { test, expect } from "@playwright/test";
import { openChapterQuiz } from "./engineering-progress";
import { courses, control, login, headers } from "./course-login";

test("play an original track and solve the first Cadence lab and quiz", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 131 : 130;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "ai-engineering-crash-course";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    await expect(page.locator(".lessonPlayer h1")).toHaveText("Merre tartunk");
    await expect(
      page.getByLabel("Felolvasó hang").locator("option"),
    ).toHaveCount(14);
    const term = page.locator(".transcript .term").first();
    await expect(term).toContainText("agent");
    await expect(term.locator("sup")).toHaveText("1");
    await term.click();
    await expect(page.getByRole("dialog")).toContainText("eszközöket használ");
    await page.getByRole("button", { name: "Vissza a leckéhez" }).click();
    await page.getByRole("button", { name: "Felolvasás indítása" }).click();
    await expect
      .poll(() =>
        page.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime),
      )
      .toBeGreaterThan(0.1);
    const volume = page.getByRole("slider", { name: "Hangerő", exact: true });
    const audio = page.locator("audio");
    await expect(volume).toBeVisible();
    await volume.fill("35");
    await expect(audio).toHaveJSProperty("volume", 0.35);
    await expect(audio).toHaveJSProperty("paused", false);
    await page.getByRole("button", { name: "Némítás" }).click();
    await expect(audio).toHaveJSProperty("muted", true);
    await expect(volume).toHaveValue("0");
    await page.getByRole("button", { name: "Hang bekapcsolása" }).click();
    await expect(audio).toHaveJSProperty("muted", false);
    await expect(volume).toHaveValue("35");
    await volume.press("Home");
    await expect(audio).toHaveJSProperty("volume", 0);
    await volume.press("ArrowRight");
    await expect(audio).toHaveJSProperty("muted", false);
    await expect(audio).toHaveJSProperty("volume", 0.01);
    await volume.fill("40");
    await page
      .getByRole("button", { name: "Felolvasás szüneteltetése" })
      .click();
    await page.getByLabel("Felolvasó hang").selectOption({ index: 1 });
    await expect(audio).toHaveJSProperty("volume", 0.4);
    await page
      .getByRole("button", { name: "Prezentáció", exact: true })
      .click();
    await expect(volume).toHaveValue("40");
    await page.getByRole("button", { name: "Tananyag", exact: true }).click();
    const toggle = page.getByRole("button", { name: "Tartalomjegyzék" });
    if (await toggle.isVisible()) await toggle.click();
    await page.getByRole("link", { name: /Adatbázis-migrációk/ }).click();
    const diagram = page.locator(".illustratedSteps");
    await expect(
      diagram.locator(".nbScreen .nbStack > :not([inert])"),
    ).toContainText("schema.ts");
    await diagram.getByRole("button", { name: "Próba", exact: true }).click();
    await expect(
      diagram.locator(".nbWhy .nbStack > :not([inert])"),
    ).toContainText("visszaolvasható");
    const lab = page.locator(".practice").filter({ hasText: "A notes mező" });
    await lab.getByRole("radio").nth(1).check();
    await lab.getByRole("button", { name: "Ellenőrzés" }).click();
    await expect(lab).toContainText("Minden ellenőrzés sikerült.");
    await openChapterQuiz(page);
    const quiz = page.locator('[data-assessment="quiz"]');
    await expect(quiz.locator("fieldset")).toHaveCount(9);
    for (const field of await quiz.locator("fieldset").all())
      await field.getByRole("radio").first().check();
    await quiz.getByRole("button", { name: "Válaszok beküldése" }).click();
    await expect(quiz.locator(".attempt")).toHaveCount(1);
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
