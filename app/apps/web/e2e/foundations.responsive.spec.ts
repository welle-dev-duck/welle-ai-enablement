import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("take a diagnostic, edit tokens and revisit a chapter quiz", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 127 : 126;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "llm-fundamentals";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    const diagnostic = page.locator('[data-assessment="diagnostic"]');
    await diagnostic.locator("summary").click();
    await diagnostic.getByRole("radio").first().check();
    await diagnostic
      .getByRole("button", { name: "Válaszok beküldése" })
      .click();
    await expect(diagnostic.locator(".attempt")).toBeVisible();
    await page.getByRole("link", { name: "Következő lecke" }).click();
    await expect(page.locator("article h1")).toHaveText(
      "Hogyan lesz a szövegből token?",
    );
    const demo = page.locator('[data-demo="tokens"]');
    await demo.getByLabel("Próbaszöveg").fill("Kék ég.");
    await expect(demo.locator("output")).toContainText("3 token");
    await page.getByRole("button", { name: "Felolvasás indítása" }).click();
    await expect
      .poll(() =>
        page.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime),
      )
      .toBeGreaterThan(0.1);
    await page
      .getByRole("button", { name: "Felolvasás szüneteltetése" })
      .click();
    const quiz = page.locator('[data-assessment="quiz"]').first();
    await quiz.locator("summary").click();
    await quiz.getByRole("radio").nth(1).check();
    await quiz.getByRole("button", { name: "Válaszok beküldése" }).click();
    await expect(quiz.locator(".attempt")).toContainText("100%");
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
