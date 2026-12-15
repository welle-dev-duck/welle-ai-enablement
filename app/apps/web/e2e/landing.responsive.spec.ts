import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("Hungarian pages contain the offers and initial calculations without JavaScript", async ({
  browser,
  baseURL,
}, info) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: info.project.use.viewport,
  });
  try {
    for (const [route, title, price] of [
      ["/", "AI a napi", ""],
      ["/engineering", "Ticketből", "30 000 Ft"],
      ["/management", "Csapatvezetés", "790 000 Ft"],
      ["/executive", "AI-képzés", "1 290 000 Ft"],
      ["/automatizalas", "Kevesebb", "2 490 000 Ft"],
    ]) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", "hu");
      await expect(page.locator("h1")).toContainText(title);
      await expect(page.locator(".paper img.current")).toBeVisible();
      expect(
        await page
          .locator(".paper img.current")
          .evaluate((el) => (el as HTMLImageElement).naturalWidth),
      ).toBeGreaterThan(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      if (price) {
        await expect(page.locator("#offers summary").first()).toContainText(
          price,
        );
        await expect(page.locator("#total")).toHaveText(price);
        await expect(
          page.locator("#offers .chain button").first(),
        ).toBeVisible();
        await expect(page.locator("#gyik details")).toHaveCount(3);
      } else await expect(page.locator(".paths a")).toHaveCount(4);
    }
  } finally {
    await page.close();
  }
});

test("department navigation, demos, course download and ROI controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Következő kép" }).click();
  await expect(page.locator("#showOffers")).toHaveAttribute(
    "href",
    "/engineering",
  );
  await page.locator("#showOffers").click();
  await expect(page.locator("#tananyag details")).toHaveCount(6);
  await expect(page.locator('#menu a[href="/"]')).toHaveCount(0);
  await expect(page.locator("header .brand")).toHaveAttribute("href", "/");
  const download = page.waitForEvent("download");
  await page.locator("[download]").click();
  expect((await download).suggestedFilename()).toBe("Engineering-skills.zip");
  await page.locator("#seats").fill("3");
  await expect(page.locator("#total")).toHaveText("90 000 Ft");
  await page.locator(".reset").click();
  await expect(page.locator("#total")).toHaveText("30 000 Ft");
  if (await page.locator(".toggle").isVisible()) {
    await page.getByRole("button", { name: "Menü" }).click();
  }
  await page.locator('#menu a[href="/management"]').click();
  await expect(page.locator("h1")).toContainText("Csapatvezetés");
  await page.locator(".topicList button").last().click();
  await page.locator(".hero .try").click();
  await expect(page.locator("#situation")).not.toBeEmpty();
  await page.locator("#hintManager summary").click();
  await page.locator("#migration").fill("8");
  await expect(page.locator("#verdict")).toContainText("8%");
  await page.keyboard.press("Escape");
  await page.locator("#offers > details > summary").last().click();
  await page
    .locator("#offers > details")
    .last()
    .locator(".programActions button")
    .last()
    .click();
  await expect(page.locator("#course")).toHaveValue("1");
  await page.locator("#package").selectOption("329000");
  await page.locator("#minutes").fill("0");
  await expect(page.locator("#months")).toHaveText("Nincs");
  await page.goto("/executive");
  await page.locator(".hero .try").click();
  await page.locator(".questionsToAI button").last().click();
  await page.locator("#migration").fill("180000");
  await expect(page.locator("#verdict")).toContainText("ugyanannyiba");
  await page.goto("/automatizalas");
  await page.locator(".hero .try").click();
  await page.locator("#requestType").selectOption({ index: 2 });
  await expect(page.locator("#verdict")).toContainText("már szerepel");
  expect(errors).toEqual([]);
});

test("inquiry submission retains input on failure and confirms only after success", async ({
  page,
}) => {
  const requests: unknown[] = [];
  await page.route("**/api/inquiries", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ status: requests.length === 1 ? 503 : 204 });
  });
  await page.goto("/engineering");
  await page.locator("#offers .chain button").first().click();
  await expect(page.locator("#offers .stepInfo").first()).toBeVisible();
  await page.locator(".programActions .primary").click();
  await page.locator("#email").fill("welle@example.test");
  await page.locator("#task").fill("Hat fővel tervezünk.");
  const submit = page.locator("#contact button[type=submit]");
  await submit.click();
  await expect(
    page.getByRole("alert").filter({ hasText: "nem sikerült" }),
  ).toBeVisible();
  await expect(page.locator("#task")).toHaveValue("Hat fővel tervezünk.");
  await submit.click();
  await expect(page.locator("#received")).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[1]).toEqual({
    page: "engineering",
    program: "Welle Engineering · Online kurzus",
    email: "welle@example.test",
    task: "Hat fővel tervezünk.",
  });
});
