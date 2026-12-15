import { expect, type Page } from "@playwright/test";
import { test as base } from "./with-fixture";
import { courses, login, readAccount } from "./course-login";

const details = courses + "/courses/llm-fundamentals";
const lesson = courses + "/learn/llm-fundamentals";
const teamPurchase = (page: Page) =>
  page.getByRole("button", { name: "Csapatnak vásárolok", exact: true });
const buy = (page: Page) =>
  page.getByRole("button", { name: "Vásárlás szimulálása" });

// Simulate different clients so independent fixtures do not share the OTP quota.
let nextClient = 1;
const clientHeaders = (worker: number) => ({
  "X-Forwarded-For": `198.19.${191 + worker}.${nextClient++}`,
});

const test = base.extend<{
  buyer: Page;
  member: Page;
}>({
  buyer: async ({ page, request, fixture }, provide, info) => {
    await page.context().setExtraHTTPHeaders(clientHeaders(info.workerIndex));
    await page.goto(details);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request);
    await expect(buy(page)).toBeEnabled();
    await provide(page);
  },
  member: async ({ browser }, provide, info) => {
    const member = await browser.newPage({
      viewport: info.project.use.viewport,
    });
    try {
      await member.setExtraHTTPHeaders(clientHeaders(info.workerIndex));
      await provide(member);
    } finally {
      await member.close();
    }
  },
});

test("a second checkout tab cannot buy the same personal course again", async ({
  buyer,
}) => {
  const other = await buyer.context().newPage();
  await other.goto(details);
  await expect(buy(other)).toBeEnabled();
  await buy(buyer).click();
  await expect(buyer).toHaveURL(lesson);

  await buy(other).click();
  await expect(other.locator(".checkout").getByRole("alert")).toContainText(
    "Az adatok megváltoztak",
  );
  await other.getByRole("button", { name: "Rendelés ellenőrzése" }).click();
  await expect(teamPurchase(other)).toHaveAttribute("aria-expanded", "false");
  await expect(buy(other)).toBeHidden();
  await expect(
    other.getByRole("checkbox", { name: "Csapatnak vásárolok" }),
  ).toHaveCount(0);
  await other.getByRole("link", { name: "Tanulás folytatása" }).click();
  await expect(other).toHaveURL(lesson);
  expect(await readAccount(other, "courses/orders")).toMatchObject([
    {
      course: "llm-fundamentals",
      status: "completed",
      quantity: 1,
      total: 9900,
      teamName: null,
    },
  ]);
});

test("a personal license leaves all newly purchased team seats available", async ({
  buyer,
}, info) => {
  await buy(buyer).click();
  await expect(buyer).toHaveURL(lesson);
  await buyer.goto(courses + "/courses");
  const owned = buyer.getByRole("link", { name: /LLM-ek és AI-harness-ek/ });
  await expect(owned).toContainText("Már a tiéd");
  await owned.click();
  await expect(
    buyer.getByRole("link", { name: "Tanulás folytatása" }),
  ).toHaveAttribute("href", "/learn/llm-fundamentals");
  const toggle = teamPurchase(buyer);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(buyer.getByRole("spinbutton")).toBeHidden();
  await expect(buy(buyer)).toBeHidden();
  await buyer.evaluate(() => document.fonts.ready);
  await expect(
    buyer.getByRole("link", { name: "Tanulás folytatása" }),
  ).toBeInViewport();
  expect(
    await buyer.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await buyer.screenshot({
    path: info.outputPath("owned-course.png"),
    fullPage: true,
  });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(buyer.getByRole("checkbox")).toHaveCount(0);
  await buyer.getByRole("spinbutton").fill("2");
  expect(
    await buyer.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await buyer.screenshot({
    path: info.outputPath("team-purchase.png"),
    fullPage: true,
  });
  await toggle.press("Enter");
  await expect(buyer.getByText(/Nettó összeg/)).toBeHidden();
  await expect(buy(buyer)).toBeHidden();
  await toggle.press("Space");
  await expect(buyer.getByRole("spinbutton")).toHaveValue("2");
  await expect(buyer.locator(".checkout")).toContainText("19 800 Ft");
  await buy(buyer).click();
  await expect(buyer.getByText("2 szabad hely")).toBeVisible();
  await buyer.getByRole("link", { name: "Saját hely aktiválása" }).click();
  await expect(buyer).toHaveURL(lesson);
  await buyer.goto(courses + "/team");
  await expect(buyer.getByText("2 szabad hely")).toBeVisible();
  await buyer.getByRole("link", { name: "További helyek vásárlása" }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(buyer.getByRole("spinbutton")).toHaveValue("5");
  expect(await readAccount(buyer, "courses/library")).toMatchObject([
    { course: "llm-fundamentals" },
  ]);
  await buyer.goto(courses + "/orders");
  await expect(buyer.getByText(/Teljesítve/)).toHaveCount(2);
  await expect(buyer.getByText(/1 × 9900 Ft = 9900 Ft/)).toBeVisible();
  await expect(buyer.getByText(/2 × 9900 Ft = 19\s800 Ft/)).toBeVisible();
});

test("a failed second personal purchase preserves the first course and can be retried", async ({
  buyer,
}) => {
  await buy(buyer).click();
  await expect(buyer).toHaveURL(lesson);
  await buyer.goto(courses + "/courses");
  const second = buyer.getByRole("link", {
    name: /AI Engineering Crash Course/,
  });
  await expect(second).toContainText("30 000 Ft");
  await second.click();
  await expect(buyer.getByRole("checkbox")).not.toBeChecked();
  await buyer
    .getByRole("button", { name: "Sikertelen fizetés szimulálása" })
    .click();
  await expect(buyer.getByText(/Sikertelen · Szimuláció/)).toBeVisible();
  await expect(buyer.getByText(/Nem történt terhelés/)).toBeVisible();
  await buyer.goto(courses + "/library");
  await expect(buyer.locator(".courseCard")).toHaveCount(1);
  await buyer.getByRole("link", { name: /LLM-ek és AI-harness-ek/ }).click();
  await expect(buyer).toHaveURL(lesson);

  await buyer.goto(courses + "/orders");
  await buyer.getByRole("link", { name: "Új vásárlás indítása" }).click();
  await expect(buyer).toHaveURL(
    courses + "/courses/ai-engineering-crash-course",
  );
  await buy(buyer).click();
  await expect(
    buyer.getByRole("heading", { name: "Merre tartunk" }),
  ).toBeVisible();
  await buyer.goto(courses + "/library");
  await expect(buyer.locator(".courseCard")).toHaveCount(2);
  await expect(
    buyer.getByRole("link", { name: /LLM-ek és AI-harness-ek/ }),
  ).toBeVisible();
  await expect(
    buyer.getByRole("link", { name: /AI Engineering Crash Course/ }),
  ).toBeVisible();
  await buyer.goto(courses + "/orders");
  await expect(buyer.getByText(/Teljesítve · Szimuláció/)).toHaveCount(2);
  await expect(buyer.getByText(/Sikertelen · Szimuláció/)).toHaveCount(1);
  await expect(
    buyer.getByRole("heading", { name: "AI Engineering Crash Course" }),
  ).toHaveCount(2);
});

test("canceling a team checkout issues no seats and retry keeps the quantity", async ({
  buyer,
}) => {
  await buyer.getByRole("checkbox", { name: "Csapatnak vásárolok" }).check();
  const seats = buyer.getByRole("spinbutton", { name: "Helyek száma" });
  const checkout = buyer.locator(".checkout");
  const cancel = buyer.getByRole("button", { name: "Vásárlás megszakítása" });
  for (const value of ["", "0", "1.5", "101"]) {
    await seats.fill(value);
    await expect(checkout).toContainText("1–100 fő");
    await expect(buy(buyer)).toBeDisabled();
    await expect(cancel).toBeDisabled();
  }
  await seats.fill("100");
  await expect(checkout).toContainText("990 000 Ft");
  await expect(buy(buyer)).toBeEnabled();
  await seats.fill("3");
  await cancel.click();
  await expect(buyer.getByText(/Megszakítva · Szimuláció/)).toBeVisible();
  await expect(buyer.getByText(/Nem történt terhelés/)).toBeVisible();
  expect(await readAccount(buyer, "courses/batches")).toEqual([]);
  expect(await readAccount(buyer, "courses/library")).toEqual([]);

  await buyer.getByRole("link", { name: "Új vásárlás indítása" }).click();
  await expect(seats).toHaveValue("3");
  await expect(checkout).toContainText("29 700 Ft");
  await buy(buyer).click();
  await expect(buyer.getByText("3 szabad hely")).toBeVisible();
  await expect(buyer.getByLabel("Aktiválási hivatkozás")).toHaveCount(1);
  await expect(
    buyer.getByRole("link", { name: "A rendelés helyei" }),
  ).toHaveCount(1);
  await buyer.goto(lesson);
  await expect(buyer).toHaveURL(details);
  await expect(buyer.getByRole("checkbox")).not.toBeChecked();
});

test("checking a lost personal confirmation opens the receipt without buying again", async ({
  buyer,
}) => {
  let submissions = 0;
  await buyer.route("**/api/courses/orders/personal", async (route) => {
    submissions++;
    const response = await route.fetch();
    expect(response.status()).toBe(204);
    await route.abort("connectionreset");
  });
  await buy(buyer).click();
  await expect(buyer.locator(".checkout").getByRole("alert")).toBeVisible();
  await buyer.getByRole("button", { name: "Rendelés ellenőrzése" }).click();
  await expect(buyer).toHaveURL(/\/orders\?receipt=/);
  await expect(buyer.getByText(/Teljesítve · Szimuláció/)).toBeVisible();
  await expect(buyer.getByText(/1 × 9900 Ft = 9900 Ft/)).toBeVisible();
  await buyer.reload();
  await expect(
    buyer.getByRole("link", { name: "Új vásárlás indítása" }),
  ).toHaveCount(0);
  expect(submissions).toBe(1);
  expect(await readAccount(buyer, "courses/orders")).toHaveLength(1);
  await buyer.goto(courses + "/library");
  await buyer.getByRole("link", { name: /LLM-ek és AI-harness-ek/ }).click();
  await expect(buyer).toHaveURL(lesson);
});

test("an outdated activation page cannot assign the last seat to a second learner", async ({
  buyer,
  member,
  fixture,
  request,
}) => {
  await buyer.getByRole("checkbox").check();
  await buyer.getByRole("spinbutton").fill("1");
  await buy(buyer).click();
  const link = await buyer.getByLabel("Aktiválási hivatkozás").inputValue();
  await member.goto(link);
  await login(member, fixture.member.email, request);
  const activate = member.getByRole("button", { name: "Kurzus aktiválása" });
  await expect(activate).toBeVisible();

  await buyer.getByRole("link", { name: "Saját hely aktiválása" }).click();
  await buyer.getByRole("button", { name: "Kurzus aktiválása" }).click();
  await expect(buyer).toHaveURL(lesson);
  await activate.click();
  await expect(
    member.getByRole("heading", { name: /Minden hely elkelt/ }),
  ).toBeVisible();
  await expect(activate).toHaveCount(0);
  await member.goto(lesson);
  await expect(member).toHaveURL(details);
  await buyer.goto(link);
  await expect(buyer).toHaveURL(lesson);
  await buyer.goto(courses + "/team");
  await expect(buyer.getByText("1 helyből 1 aktiválva")).toBeVisible();
  await expect(buyer.getByLabel("Aktiválási hivatkozás")).toHaveCount(0);
});

test("a regular team member can buy privately but cannot place a team order", async ({
  member,
  fixture,
  request,
}) => {
  await member.goto(details + "?seats=3");
  await member.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
  await login(member, fixture.member.email, request);
  await expect(
    member.getByText(/Kérj helyet a csapat tulajdonosától/),
  ).toBeVisible();
  await expect(buy(member)).toHaveCount(0);
  await expect(
    member.getByRole("button", { name: "Helyek igénylése" }),
  ).toHaveCount(0);
  await member.getByRole("checkbox").uncheck();
  await expect(member.locator(".checkout")).toContainText(fixture.member.email);
  await buy(member).click();
  await expect(member).toHaveURL(lesson);
  await member.goto(courses + "/orders");
  await expect(member.getByText(/1 × 9900 Ft = 9900 Ft/)).toBeVisible();
  await expect(member.getByText("Test Workshop")).toHaveCount(0);
});

test("signing back in from a personal offer shows existing access before any new order", async ({
  buyer,
  fixture,
  request,
}) => {
  await buy(buyer).click();
  await expect(buyer).toHaveURL(lesson);
  const original = await readAccount(buyer, "courses/orders");
  expect(original).toHaveLength(1);
  await buyer.getByText("Fiókom", { exact: true }).click();
  await buyer.getByRole("button", { name: "Kilépés" }).click();
  await expect(
    buyer.getByRole("link", { name: "Belépés", exact: true }),
  ).toBeVisible();

  await buyer.goto(details);
  await expect(buyer.getByRole("checkbox")).not.toBeChecked();
  await buyer.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
  await login(buyer, fixture.owner.email, request, 1);
  const resume = buyer.getByRole("link", { name: "Tanulás folytatása" });
  await expect(resume).toBeInViewport();
  await expect(buyer.getByText("Már a tiéd", { exact: true })).toBeVisible();
  await expect(teamPurchase(buyer)).toHaveAttribute("aria-expanded", "false");
  await expect(buyer.getByRole("spinbutton")).toBeHidden();
  await expect(buyer.getByText(/Ft/).filter({ visible: true })).toHaveCount(0);
  await expect(buy(buyer)).toBeHidden();
  await resume.focus();
  await buyer.keyboard.press("Tab");
  await expect(teamPurchase(buyer)).toBeFocused();
  await resume.click();
  await expect(buyer).toHaveURL(lesson);
  expect(await readAccount(buyer, "courses/orders")).toEqual(original);
  expect(await readAccount(buyer, "courses/batches")).toEqual([]);
});
