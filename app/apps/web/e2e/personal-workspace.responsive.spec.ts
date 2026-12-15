import { expect, test } from "@playwright/test";
import { control, courses, headers, login, readAccount } from "./course-login";

test("a private purchase survives team creation and switching", async ({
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
          ? "198.19.190.41"
          : "198.19.190.40",
    });
    const slug = "llm-fundamentals";
    const details = courses + "/courses/" + slug;
    await page.goto(details);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(
      page.getByRole("heading", { name: "Mit lát a nyelvi modell?" }),
    ).toBeVisible();
    expect(await readAccount(page, "auth/organization/list")).toEqual([]);
    const library = await readAccount(page, "courses/library");
    expect(library).toHaveLength(1);
    await page.goto(courses + "/team");
    const teams = page.getByRole("combobox", { name: "Csapat", exact: true });
    const first = "Diófa " + info.project.name;
    for (const name of [first, "Gesztenye " + info.project.name]) {
      if (name !== first)
        await page
          .getByRole("button", { name: "Új csapat létrehozása" })
          .click();
      await page.getByLabel("Csapat neve").fill(name);
      await Promise.all([
        page.waitForEvent("load"),
        page
          .getByRole("button", { name: "Csapat létrehozása", exact: true })
          .click(),
      ]);
      await expect(teams.locator("option:checked")).toHaveText(name);
    }
    await Promise.all([
      page.waitForEvent("load"),
      teams.selectOption({ label: first }),
    ]);
    await expect(teams.locator("option:checked")).toHaveText(first);
    await expect(
      page.getByText("Ehhez a csapathoz még nem tartozik vásárlás."),
    ).toBeVisible();
    await page.goto(courses + "/library");
    await expect(page.locator(".courseCard")).toHaveCount(1);
    expect(await readAccount(page, "courses/library")).toEqual(library);
    await page.goto(details);
    await expect(page.getByRole("spinbutton")).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Csapatnak vásárolok" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Tanulás folytatása" }).click();
    await expect(page).toHaveURL(courses + "/learn/" + slug);
  } finally {
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
