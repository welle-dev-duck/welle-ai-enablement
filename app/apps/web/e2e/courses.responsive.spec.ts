import { test, expect, type Page } from "@playwright/test";

const courses = "http://courses.localhost:4301";
const control = "http://127.0.0.1:4300/__e2e";
const auth = "http://auth.localhost:4301";
test("team checkout, external claim and personal course across hosts", async ({
  page,
  browser,
  request,
}, info) => {
  test.setTimeout(95000);
  const headers = { authorization: "Bearer " + process.env.E2E_CONTROL_TOKEN };
  const seed = await request.post(control + "/fixtures", { headers });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  const learner = await browser.newPage({
    viewport: info.project.use.viewport,
  });
  async function login(tab: Page, email: string) {
    await expect(tab).toHaveURL(new RegExp("^" + auth + "/auth/sign-in"));
    await tab.locator("#email").fill(email);
    await tab.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
    let otp = "";
    await expect
      .poll(
        async () => {
          const mail = await request.get(
            control + "/mail?to=" + encodeURIComponent(email),
            { headers },
          );
          otp = (await mail.json()).at(-1)?.text.match(/\b\d{6}\b/)?.[0] ?? "";
          return otp.length;
        },
        { timeout: 15000 },
      )
      .toBe(6);
    await tab.locator('input[autocomplete="one-time-code"]').fill(otp);
    await tab.getByRole("button", { name: "Folytatás", exact: true }).click();
    await expect(tab).toHaveURL(
      new RegExp("^" + courses + "/(courses|redeem)/"),
    );
  }
  try {
    await page.goto(courses);
    await expect(page.locator("h1")).toHaveText("Kurzusok.");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
    await page.getByRole("link", { name: /LLM-ek és AI-harness-ek/ }).click();
    await page.getByRole("checkbox").check();
    await page.getByRole("spinbutton").fill("7");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email);
    await expect(page.getByRole("checkbox")).toBeChecked();
    await expect(page.getByRole("spinbutton")).toHaveValue("7");
    await page.getByRole("spinbutton").fill("5");
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.getByText("5 szabad hely")).toBeVisible();
    const url = await page.getByLabel("Aktiválási hivatkozás").inputValue();
    expect(url.startsWith(courses + "/redeem/")).toBe(true);
    await learner.goto(url);
    await login(learner, fixture.newcomer.email);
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
      learner.getByRole("heading", { name: "Mikor kész egy hibajavítás?" }),
    ).toBeVisible();
    await learner.goto(courses + "/library");
    await expect(learner.locator(".courseCard")).toHaveCount(2);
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
