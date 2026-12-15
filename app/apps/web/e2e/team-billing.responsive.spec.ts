import { test, expect } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";

test("team purchases keep separate links and prices when an owner claims and switches teams", async ({
  page,
  request,
}, info) => {
  test.setTimeout(90000);
  page.setDefaultTimeout(12000);
  const seed = await request.post(control + "/fixtures", { headers });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "mobile-chromium"
          ? "198.19.190.45"
          : "198.19.190.44",
    });
    const slug = "llm-fundamentals";
    const details = courses + "/courses/" + slug;
    await page.goto(details + "?seats=3");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    const create = async (name: string) => {
      await page.getByLabel("Csapat neve").fill(name);
      await Promise.all([
        page.waitForEvent("load"),
        page
          .getByRole("button", { name: "Csapat létrehozása", exact: true })
          .click(),
      ]);
      await expect(
        page
          .getByRole("combobox", { name: "Csapat", exact: true })
          .locator("option:checked"),
      ).toHaveText(name);
    };
    const first = "Hársfa " + info.project.name;
    await create(first);
    const buy = page.getByRole("button", { name: "Vásárlás szimulálása" });
    await buy.click();
    const links = page.getByLabel("Aktiválási hivatkozás");
    await expect(links).toHaveCount(1);
    const link = await links.inputValue();
    expect(await readAccount(page, "courses/library")).toEqual([]);
    await page.getByRole("link", { name: "Saját hely aktiválása" }).click();
    await page.getByRole("button", { name: "Kurzus aktiválása" }).click();
    await expect(page).toHaveURL(courses + "/learn/" + slug);
    await page.goto(details);
    await expect(buy).toBeHidden();
    await page.getByRole("button", { name: "Csapatnak vásárolok" }).click();
    await page.getByRole("spinbutton").fill("2");
    await buy.click();
    await expect(links).toHaveCount(2);
    const urls = await links.evaluateAll((elements) =>
      elements.map((node) => (node as HTMLInputElement).value),
    );
    expect(new Set(urls).size).toBe(2);
    expect(urls).toContain(link);
    await expect(page.getByText("2 szabad hely")).toHaveCount(2);
    await expect(page.getByText(/3 × 9900 Ft/)).toBeVisible();
    await expect(page.getByText(/2 × 9900 Ft/)).toBeVisible();
    await page.getByRole("button", { name: "Új csapat létrehozása" }).click();
    await create("Bükk " + info.project.name);
    await expect(links).toHaveCount(0);
    await expect(page.getByText(/3 × 9900 Ft/)).toHaveCount(0);
    await Promise.all([
      page.waitForEvent("load"),
      page
        .getByRole("combobox", { name: "Csapat", exact: true })
        .selectOption({ label: first }),
    ]);
    await expect(links).toHaveCount(2);
    await expect(page.getByText(/3 × 9900 Ft/)).toBeVisible();
    expect(await readAccount(page, "courses/library")).toHaveLength(1);
  } finally {
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
