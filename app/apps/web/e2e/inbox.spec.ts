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
    const bell = page.getByRole("button", { name: /Értesítések/ });
    const panel = page.locator(".noticePanel");
    await bell.click();
    await expect(panel).toContainText("Még nem érkezett értesítésed.");
    await expect(
      panel.getByRole("link", { name: "Összes értesítés" }),
    ).toHaveAttribute("href", "/inbox");
    await bell.click();
    await expect(panel).toBeHidden();
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
    await bell.click();
    await panel.getByRole("link", { name: "Sikeres vásárlás" }).click();
    await expect(page.getByText(/1 × 9900 Ft/)).toBeVisible();
    await expect(panel).toBeHidden();
    const target = await assertNotice(page, request, email, "Sikeres vásárlás");
    await expect(page).toHaveURL(target);
    await expect(page.getByText(/1 × 9900 Ft/)).toBeVisible();
    await assertNotice(page, request, email, "A kurzusod elérhető");
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
