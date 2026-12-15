import { expect, test } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";

test("a lost team confirmation reloads the original receipt without another charge", async ({
  page,
  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(12000);
  const seed = await request.post(control + "/fixtures", { headers });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "mobile-chromium"
          ? "198.19.190.43"
          : "198.19.190.42",
    });
    await page.goto(courses + "/courses/llm-fundamentals?seats=3");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request);
    const checkout = page.locator(".checkout");
    await expect(
      checkout.getByText("LLM-ek és AI-harness-ek", { exact: true }),
    ).toBeVisible();
    await expect(
      checkout
        .getByText("Test Workshop", { exact: true })
        .filter({ visible: true }),
    ).toBeVisible();
    await expect(checkout).toContainText("3 × 9900 Ft");
    await expect(checkout).toContainText("29 700 Ft");
    await expect(checkout).toContainText("HUF");
    let confirmations = 0;
    await page.route("**/api/courses/orders/team", async (route) => {
      confirmations++;
      const response = await route.fetch();
      expect(response.status()).toBe(204);
      await route.abort("connectionreset");
    });
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(checkout.getByRole("alert")).toHaveText(
      "Nem sikerült a művelet. Próbáld újra.",
    );
    await page.context().clearCookies();
    const expired = page.url();
    page = await page.context().newPage();
    await page.goto(expired);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request, 1);
    await expect(page).toHaveURL(/\/orders\?receipt=/);
    await expect(page.getByText(/3 × 9900 Ft/)).toBeVisible();
    await expect(page.getByText(/Teljesítve/)).toBeVisible();
    expect(await readAccount(page, "courses/orders")).toHaveLength(1);
    expect(await readAccount(page, "courses/batches")).toMatchObject([
      { remaining: 3 },
    ]);
    expect(confirmations).toBe(1);
    await page.goto(courses + "/courses/ai-engineering-crash-course");
    await expect(page.locator(".checkout")).toContainText(fixture.owner.email);
    await page.getByRole("button", { name: "Vásárlás megszakítása" }).click();
    await expect(page.getByText(/Megszakítva/)).toBeVisible();
    expect(await readAccount(page, "courses/library")).toEqual([]);
  } finally {
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
