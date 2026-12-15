import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("choose an implementation, retry after failed checks and work through a scenario", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 119 : 118;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "ai-engineering-crash-course";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    const exercise = page.locator(".practice").first();
    await expect(exercise.getByText("Mintamegoldás")).toHaveCount(0);
    await exercise.getByRole("radio").first().check();
    await exercise.getByRole("button", { name: "Ellenőrzés" }).click();
    await expect(exercise.getByText("Próbáld újra!")).toBeVisible();
    await exercise.getByText("Mintamegoldás").click();
    await expect(exercise.locator("details p")).toContainText("azonosító");
    await exercise.getByRole("radio").nth(1).check();
    await exercise.getByRole("button", { name: "Ellenőrzés" }).click();
    await expect(
      exercise.getByText("Minden ellenőrzés sikerült."),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.locator(".practice").first().getByRole("radio").nth(1),
    ).toBeChecked();
    const scenario = page.locator(".practice").nth(1);
    await scenario.getByRole("radio").first().check();
    await scenario.getByRole("button", { name: "Ellenőrzés" }).click();
    await expect(
      scenario.getByText("Minden ellenőrzés sikerült."),
    ).toBeVisible();
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
