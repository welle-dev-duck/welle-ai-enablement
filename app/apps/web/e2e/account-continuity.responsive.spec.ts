import { test, expect } from "@playwright/test";
import {
  readAccount,
  courses,
  control,
  login,
  headers,
  enterCode,
} from "./course-login";

test("verified email replacement preserves the buyer, order and course after signing out", async ({
  page,
  request,
}, info) => {
  test.setTimeout(90000);
  page.setDefaultTimeout(12000);
  const seed = await request.post(control + "/fixtures", { headers });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  const original = fixture.newcomer.email;
  const replacement = "changed." + fixture.id + "@example.test";
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "mobile-chromium"
          ? "198.19.190.31"
          : "198.19.190.30",
    });
    await page.goto(courses + "/courses/llm-fundamentals");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, original, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
    const orders = await readAccount(page, "courses/orders");
    const licenses = await readAccount(page, "courses/library");
    expect(orders).toHaveLength(1);
    expect(licenses).toMatchObject([
      { licenseId: expect.any(String), course: "llm-fundamentals" },
    ]);
    const header = page.locator("header.bar");
    const account = header.locator("summary", { hasText: "Fiókom" });
    const bell = header.getByRole("button", { name: /Értesítések/ });
    await expect(bell).toBeInViewport({ ratio: 1 });
    await expect(bell).toHaveAttribute("data-unread", "true");
    await expect(bell).toHaveAccessibleName(/olvasatlan/);
    await expect(header.locator("details a[href='/inbox']")).toHaveCount(0);
    const lessonUrl = page.url();
    const panel = header.locator(".noticePanel");
    await bell.click();
    await expect(panel.locator("li")).toHaveCount(2);
    await expect(page).toHaveURL(lessonUrl);
    await expect(panel).toBeInViewport({ ratio: 1 });
    await expect(
      panel.getByRole("link", { name: "A kurzusod elérhető" }),
    ).toHaveAttribute("href", /^\/learn\//);
    await expect(bell).toHaveAttribute("data-unread", "false");
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(bell).toBeFocused();
    await bell.click();
    await account.click();
    await expect(panel).toBeHidden();
    await bell.click();
    await expect(header.locator(".account[open]")).toHaveCount(0);
    await panel.getByRole("link", { name: "Összes értesítés" }).click();
    await expect(page.locator("#inbox h1")).toHaveText("Értesítések");
    await expect(page.locator(".noticeList a")).toHaveCount(2);
    await expect(page.locator(".noticeList time").first()).toBeVisible();
    await expect(bell).toHaveAttribute("data-unread", "false");
    await page.reload();
    await expect(bell).toHaveAttribute("data-unread", "false");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await account.click();
    await page.keyboard.press("Escape");
    await expect(account).toBeFocused();
    await account.click();
    await page.getByRole("link", { name: "Profil", exact: true }).click();
    await expect(page.locator("#first-name")).toHaveValue("Test");
    await expect(account).toBeVisible();
    await expect(bell).toHaveAttribute("data-unread", "false");
    await expect(header.locator("nav a")).toHaveText([
      "Kurzusok",
      "Tanulmányaim",
      "Csapatom",
    ]);
    await bell.click();
    await expect(panel.locator("li")).toHaveCount(2);
    await page.locator("#first-name").click();
    await expect(panel).toBeHidden();
    await page.locator("#first-name").fill("Anna");
    await page.locator("#last-name").fill("Nagy");
    await page.getByRole("button", { name: "Mentés", exact: true }).click();
    await expect(page.getByText("Profil mentve")).toBeVisible();
    await page.reload();
    await expect(page.locator("#first-name")).toHaveValue("Anna");
    await expect(page.locator("#last-name")).toHaveValue("Nagy");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("link", { name: "Fiókbeállítások", exact: true })
      .click();
    await page.locator("#account-email").fill(replacement);
    await page.getByRole("link", { name: "Profil", exact: true }).click();
    await page.getByRole("button", { name: "Maradok" }).click();
    await expect(page.locator("#account-email")).toHaveValue(replacement);
    await page
      .getByRole("button", { name: "Kód küldése a jelenlegi címre" })
      .click();
    await enterCode(page, original, request, 1);
    await expect(page.getByText("Az új címre érkezett kód")).toBeVisible();
    await page.getByRole("link", { name: "Tanulmányaim" }).click();
    await page.getByRole("button", { name: "Maradok" }).click();
    expect(
      (await readAccount(page, "auth/get-session?disableCookieCache=true")).user
        .email,
    ).toBe(original);
    await enterCode(page, replacement, request);
    await expect(page.getByText("Az e-mail-címed megváltozott.")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("link", { name: "Tanulmányaim" }).click();
    await expect(page).toHaveURL(courses + "/library");
    await page.locator("summary", { hasText: "Fiókom" }).click();
    await expect(page.getByText(replacement)).toBeVisible();
    await page.getByRole("button", { name: "Kilépés" }).click();
    await expect(
      page.getByRole("link", { name: "Belépés", exact: true }),
    ).toBeVisible();
    await page.goto(courses + "/orders");
    await login(page, replacement, request, 1);
    await expect(page).toHaveURL(courses + "/orders");
    expect(
      (await readAccount(page, "auth/get-session?disableCookieCache=true"))
        .user,
    ).toMatchObject({ id: fixture.newcomer.id, email: replacement });
    expect(await readAccount(page, "courses/orders")).toEqual(orders);
    expect(await readAccount(page, "courses/library")).toEqual(licenses);
    await page.getByRole("link", { name: "Tanulmányaim" }).click();
    await page.locator(".courseCard").click();
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
  } finally {
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
