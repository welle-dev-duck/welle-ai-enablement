import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";
import { assertNotice } from "./inbox";
test("inbox and mail open the same personal receipt and licensed player", async ({
  page,
  request,
}) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.163" });
    const email = fixture.owner.email;
    await page.goto(courses + "/courses/llm-fundamentals");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
    const target = await assertNotice(page, request, email, "Sikeres vásárlás");
    await expect(page).toHaveURL(target);
    await expect(page.getByText(/1 × 9900 Ft/)).toBeVisible();
    await assertNotice(page, request, email, "A kurzusod elérhető");
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
