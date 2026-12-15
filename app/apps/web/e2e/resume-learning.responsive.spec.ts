import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("return on another device with the same completed lesson after a team change", async ({
  page,
  browser,
  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  const next = await browser.newPage({ viewport: info.project.use.viewport });
  next.setDefaultTimeout(11000);
  try {
    const client = info.project.name === "mobile-chromium" ? 100 : 98;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    await next.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + (client + 1),
    });
    const slug = "llm-fundamentals";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await page.getByRole("link", { name: "Következő lecke" }).click();
    await expect(page.locator("article h1")).toHaveText(
      "Hogyan lesz a szövegből token?",
    );
    await page.getByRole("button", { name: "Lecke befejezése" }).click();
    await expect(
      page.getByText("Lecke teljesítve", { exact: true }),
    ).toBeVisible();
    await page.goto(courses + "/team");
    const first = "Tanulók " + client;
    for (const name of [first, "Oktatók " + client]) {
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
      await expect(
        page
          .getByRole("combobox", { name: "Csapat", exact: true })
          .locator("option:checked"),
      ).toHaveText(name);
    }
    await Promise.all([
      page.waitForEvent("load"),
      page
        .getByRole("combobox", { name: "Csapat", exact: true })
        .selectOption({ label: first }),
    ]);
    await next.goto(courses + "/library");
    await login(next, fixture.newcomer.email, request, 1);
    await expect(next.getByText(/1 .*lecke kész/)).toBeVisible();
    await next.getByRole("link", { name: /LLM-ek és AI-harness-ek/ }).click();
    await expect(next.locator("article h1")).toHaveText(
      "Hogyan lesz a szövegből token?",
    );
    await expect(
      next.getByText("Lecke teljesítve", { exact: true }),
    ).toBeVisible();
  } finally {
    await next.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
