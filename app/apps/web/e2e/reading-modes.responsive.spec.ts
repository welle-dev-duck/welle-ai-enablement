import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("a term returns focus to the same passage in all three views of each course", async ({
  page,
  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "mobile-chromium"
          ? "198.19.190.103"
          : "198.19.190.102",
    });
    for (const slug of ["llm-fundamentals", "ai-engineering-crash-course"]) {
      await page.goto(courses + "/courses/" + slug);
      if (slug === "llm-fundamentals") {
        await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
        await login(page, fixture.newcomer.email, request);
      }
      await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
      const article = page.getByRole("article");
      const term = article.getByRole("button", { name: /Fogalom/ }).first();
      for (const mode of ["Tananyag", "Képes jegyzet", "Prezentáció"]) {
        const choice = article.getByRole("button", { name: mode, exact: true });
        await choice.click();
        await expect(choice).toHaveAttribute("aria-pressed", "true");
        await term.click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        expect((await dialog.innerText()).length).toBeGreaterThan(200);
        if (info.project.name === "mobile-chromium")
          await dialog
            .getByRole("button", { name: "Vissza a leckéhez" })
            .click();
        else await page.keyboard.press("Escape");
        await expect(term).toBeFocused();
        await expect(choice).toHaveAttribute("aria-pressed", "true");
      }
      if (slug === "ai-engineering-crash-course") {
        const pane = article.getByRole("region", {
          name: "Görgethető leckeszöveg",
        });
        await expect(
          pane.getByRole("heading", { name: "Merre tartunk" }),
        ).toBeVisible();
        await expect(
          pane.getByRole("heading", { name: "Hova jutsz el" }),
        ).toBeVisible();
        const size = () =>
          pane.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        const initial = await size();
        await article
          .getByRole("button", { name: "Betűméret növelése" })
          .click();
        await expect.poll(size).toBe(initial + 2);
        await article
          .getByRole("button", { name: "Alapméret visszaállítása" })
          .click();
        await expect.poll(size).toBe(initial);
        expect(
          await pane.evaluate(
            (el) =>
              el.scrollHeight > el.clientHeight &&
              el.scrollWidth <= el.clientWidth + 1,
          ),
        ).toBe(true);
        await expect(
          article.getByRole("heading", { name: "Angol szakkifejezések" }),
        ).toBeVisible();
      } else {
        await article.getByRole("button", { name: "Következő dia" }).click();
        await expect(article.locator("figure")).toBeVisible();
      }
      await article.getByRole("button", { name: "Képes jegyzet" }).click();
      await expect(article.locator("figure").first()).toBeInViewport();
      await page.getByRole("link", { name: "Következő lecke" }).click();
      await expect(article.locator("figure")).toHaveCount(1);
      await article.getByRole("button", { name: "Képes jegyzet" }).click();
      await expect(article.locator("blockquote")).toBeVisible();
    }
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
