import { test, expect, type Page } from "@playwright/test";

const courses = "http://courses.localhost:4301";
const control = "http://127.0.0.1:4300/__e2e";
const auth = "http://auth.localhost:4301";
const headers = { authorization: "Bearer " + process.env.E2E_CONTROL_TOKEN };

async function login(tab: Page, email: string, previousMessages = 0) {
  await expect(tab).toHaveURL(new RegExp("^" + auth + "/auth/sign-in"));
  await tab.locator("#email").fill(email);
  await tab.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
  let otp = "";
  await expect
    .poll(
      async () => {
        const mail = await tab.request.get(
          control + "/mail?to=" + encodeURIComponent(email),
          { headers },
        );
        otp =
          (await mail.json())
            .slice(previousMessages)
            .at(-1)
            ?.text.match(/\b\d{6}\b/)?.[0] ?? "";
        return otp.length;
      },
      { timeout: 15000 },
    )
    .toBe(6);
  await tab.locator('input[autocomplete="one-time-code"]').fill(otp);
  await tab.getByRole("button", { name: "Folytatás", exact: true }).click();
  await expect(tab).toHaveURL(new RegExp("^" + courses + "/(courses|redeem)/"));
}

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

test("returning buyers resume first and can explicitly buy seats for their team", async ({
  page,
  request,
}, info) => {
  test.setTimeout(95000);
  const seed = await request.post(control + "/fixtures", { headers });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  const details = courses + "/courses/llm-fundamentals";
  const lesson = courses + "/learn/llm-fundamentals";
  const buy = page.getByRole("button", { name: "Vásárlás szimulálása" });
  const seats = page.getByRole("spinbutton");
  const team = page.getByRole("button", { name: "Csapatnak vásárolok" });
  const resume = page.getByRole("link", { name: "Tanulás folytatása" });
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "mobile-chromium"
          ? "198.19.190.25"
          : "198.19.190.24",
    });
    await page.goto(details);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email);
    await buy.click();
    await expect(page).toHaveURL(lesson);
    await page.getByText("Fiókom").click();
    await page.getByRole("button", { name: "Kilépés" }).click();
    await expect(
      page.getByRole("link", { name: "Belépés", exact: true }),
    ).toBeVisible();

    await page.goto(details);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, 1);
    await expect(page.getByText("Már a tiéd", { exact: true })).toBeVisible();
    await expect(resume).toBeInViewport();
    await expect(team).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByText(/Ft/).filter({ visible: true })).toHaveCount(0);
    await expect(seats).toBeHidden();
    await expect(buy).toBeHidden();
    await resume.focus();
    await page.keyboard.press("Tab");
    await expect(team).toBeFocused();
    await resume.click();
    await expect(page).toHaveURL(lesson);
    await page.goto(courses + "/orders");
    await expect(page.getByText(/1 × 9900 Ft/)).toHaveCount(1);
    await expect(page.locator("main .box")).toHaveCount(1);

    await page.goto(details);
    await team.click();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await seats.fill("2");
    await team.press("Enter");
    await expect(buy).toBeHidden();
    await team.press("Space");
    await expect(seats).toHaveValue("2");
    await expect(page.locator(".total")).toContainText("19 800 Ft");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await buy.click();
    await expect(page.getByText("2 szabad hely")).toBeVisible();
    await page.goto(details + "?seats=3");
    await expect(team).toHaveAttribute("aria-expanded", "true");
    await expect(seats).toHaveValue("3");
    await expect(resume).toBeVisible();
  } finally {
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
