import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";
test("team checkout, external claim and personal course across hosts", async ({
  page,
  browser,
  request,
}, info) => {
  test.setTimeout(95000);
  const seed = await request.post(control + "/fixtures", { headers });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  const learner = await browser.newPage({
    viewport: info.project.use.viewport,
  });
  try {
    // Keep the two devices in independent test client buckets.
    const client = info.project.name === "mobile-chromium" ? 22 : 20;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    await learner.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + (client + 1),
    });
    await page.goto(courses);
    await expect(page.locator("h1")).toHaveText("Kurzusok.");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
    await page.getByRole("link", { name: /LLM-ek és AI-harness-ek/ }).click();
    await page.getByRole("checkbox").check();
    await page.getByRole("spinbutton").fill("7");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request);
    await expect(page.getByRole("checkbox")).toBeChecked();
    await expect(page.getByRole("spinbutton")).toHaveValue("7");
    await page.getByRole("spinbutton").fill("5");
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.getByText("5 szabad hely")).toBeVisible();
    const url = await page.getByLabel("Aktiválási hivatkozás").inputValue();
    expect(url.startsWith(courses + "/redeem/")).toBe(true);
    await learner.goto(url);
    await login(learner, fixture.newcomer.email, request);
    await page.reload();
    await expect(page.getByText("5 szabad hely")).toBeVisible();
    await learner.getByRole("button", { name: /Kurzus aktiválása/ }).click();
    await expect(
      learner.getByRole("heading", { name: "Mit lát a nyelvi modell?" }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByText("4 szabad hely")).toBeVisible();
    await learner.goto(courses + "/courses/ai-engineering-crash-course");
    await learner.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(
      learner.getByRole("heading", { name: "Merre tartunk" }),
    ).toBeVisible();
    await learner.goto(courses + "/library");
    await expect(learner.locator(".courseCard")).toHaveCount(2);
    await learner.evaluate(() => document.fonts.ready);
    const tile = learner
      .locator(".libraryTile")
      .filter({ hasText: "AI Engineering Crash Course" });
    const tasks = tile.locator("summary");
    const list = tile.getByRole("list");
    await expect(tasks).toContainText(/Hátralévő feladatok\s*\(\d+\)/);
    await expect(list).toBeHidden();
    const adjacent = learner
      .locator(".libraryTile")
      .filter({ hasText: "LLM-ek és AI-harness-ek" });
    const height = await adjacent.evaluate((el) => el.clientHeight);
    const size = await tile.evaluate((el) => {
      const { width, height } = el.getBoundingClientRect();
      return { width, height };
    });
    expect(size.width).toBeLessThanOrEqual(500);
    expect(size.height).toBeLessThan(460);
    await tasks.click();
    await expect(learner).toHaveURL(courses + "/library");
    await expect(list).toBeVisible();
    expect(await adjacent.evaluate((el) => el.clientHeight)).toBe(height);
    await expect(list).toContainText("80%");
    const count = await list.getByRole("listitem").count();
    expect(count).toBeGreaterThan(10);
    await expect(tasks).toContainText("(" + count + ")");
    expect(
      await list.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth && el.scrollHeight > el.clientHeight,
      ),
    ).toBe(true);
    await tasks.press("Enter");
    await expect(list).toBeHidden();
    await tile.getByRole("link").click();
    await expect(learner).toHaveURL(/\/learn\//);
    await learner.goto(url);
    await expect(learner).toHaveURL(courses + "/learn/llm-fundamentals");
    await page.reload();
    await expect(page.getByText("4 szabad hely")).toBeVisible();
    await page.getByRole("link", { name: "Saját hely aktiválása" }).click();
    await page.getByRole("button", { name: "Kurzus aktiválása" }).click();
    await expect(page).toHaveURL(courses + "/learn/llm-fundamentals");
    await page.goto(courses + "/team");
    await expect(page.getByText("3 szabad hely")).toBeVisible();
    await page.goto(courses + "/orders");
    await expect(page.getByText(/5 × 9900 Ft/)).toBeVisible();
    await page.getByText("Fiókom").click();
    await page.getByRole("button", { name: "Kilépés" }).click();
    await expect(
      page.getByRole("link", { name: "Belépés", exact: true }),
    ).toBeVisible();
    await page.goto(courses + "/library");
    await expect(page.locator("#email")).toBeVisible();
  } finally {
    await learner.close();
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
