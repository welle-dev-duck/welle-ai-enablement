import { confirmAction } from "./confirm-action";
import { staffLogin } from "./staff-login";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

// Both tests publish to the same catalog. A revision invalidates open price forms.
test.describe.configure({ mode: "default" });

test("a revised catalog preserves the buyer's library, unused link and historical amounts", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(95000);
  const seed = await request.post(control + "/fixtures", { headers });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  const recipient = await browser.newPage();
  try {
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.24" });
    await recipient.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.25" });
    await page.goto(courses + "/courses/llm-fundamentals");
    await expect(page.getByText("90–120 perc · Magyar nyelven")).toBeVisible();
    await expect(
      page.getByText("Előismeret nélkül is elkezdheted."),
    ).toBeVisible();
    await expect(page.locator(".syllabus li").first()).toHaveText(
      "A nyelvi modellek működése",
    );
    await expect(page.locator(".checkout h2")).toContainText("9900 Ft");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
    await page.goto(courses + "/courses/llm-fundamentals");
    await page.getByRole("button", { name: "Csapatnak vásárolok" }).click();
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    const link = await page.getByLabel("Aktiválási hivatkozás").inputValue();
    expect(
      (await request.post(control + "/catalog/revise", { headers })).status(),
    ).toBe(204);
    await page.goto(courses + "/library");
    await page.getByRole("link", { name: /Átdolgozott alapozó/ }).click();
    await expect(page).toHaveURL(courses + "/learn/uj-alapozo");
    await expect(page.locator("h1")).toHaveText("Új mintalecke");
    await expect(page.locator("audio")).toHaveCount(0);
    await expect(page.locator("article blockquote")).toBeVisible();
    await page.goto(courses + "/orders");
    await expect(
      page.getByRole("heading", { name: "LLM-ek és AI-harness-ek" }),
    ).toHaveCount(2);
    await expect(page.getByText(/1 × 9900 Ft/)).toBeVisible();
    await expect(page.getByText(/5 × 9900 Ft/)).toBeVisible();
    await recipient.goto(courses + "/courses/uj-alapozo");
    await expect(recipient.locator(".syllabus li").first()).toHaveText(
      "Záróvizsga",
    );
    await expect(recipient.locator(".checkout h2")).toContainText("12 500 Ft");
    await recipient.goto(link);
    await login(recipient, fixture.newcomer.email, request);
    await recipient.getByRole("button", { name: "Kurzus aktiválása" }).click();
    await expect(recipient.locator("h1")).toHaveText("Új mintalecke");
    await page.goto(courses + "/team");
    await expect(page.getByText("4 szabad hely")).toBeVisible();
  } finally {
    await recipient.close();
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});

test("preview and confirm Engineering price in the private pilot only", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const fixture = await (
    await request.post(control + "/fixtures?staff=1", { headers })
  ).json();
  const visitor = await browser.newPage();
  try {
    await staffLogin(page, request, fixture.outsider.email, 161);
    const form = page.getByRole("form", { name: /Engineering/i });
    await form.getByLabel("Nettó ár").fill("53500");
    await form.getByRole("checkbox").uncheck();

    await form.getByRole("button").click();
    await confirmAction(page);
    await expect(form.locator("strong")).toContainText("53 500 Ft");
    await visitor.goto(courses + "/courses");
    await expect(visitor.locator(".courseCard")).toHaveCount(1);
    await form.getByRole("checkbox").check();
    await form.getByRole("button").click();
    await confirmAction(page);
    await expect(page.locator("#audit .row").first()).toContainText("53500 Ft");
    await expect(page.locator("#audit .row").first()).toContainText("pilot");
    await visitor.goto(courses + "/courses/ai-engineering-crash-course");
    await expect(visitor.locator(".checkout h2")).toContainText("53 500 Ft");
  } finally {
    await visitor.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
