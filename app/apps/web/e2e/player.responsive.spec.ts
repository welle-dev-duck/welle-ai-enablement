import { test, expect, type Locator } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

const home = "http://localhost:4301/";

function horizontalBounds(container: Locator) {
  return container.evaluate((element) => {
    const { left, right } = element.getBoundingClientRect();
    return { left, right };
  });
}

test("the course logo returns to the main site", async ({ page }) => {
  const header = page.locator("header.bar");
  await page.goto(courses);
  await expect(header.locator(`nav a[href="${home}"]`)).toHaveCount(0);
  await header.getByRole("link", { name: "Welle főoldal" }).click();
  await expect(page).toHaveURL(home);
  await expect(page.locator("h1")).toContainText("AI a napi");
});

test("navigate both licensed courses and return to a stable lesson address", async ({
  page,
  request,
}, info) => {
  test.setTimeout(80000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "mobile-chromium"
          ? "198.19.190.96"
          : "198.19.190.95",
    });
    await page.goto(home);
    const landing = await horizontalBounds(page.locator("header.wrap"));
    const checkFrame = async () => {
      for (const selector of ["header.bar .wrap", "main.wrap", "footer.wrap"]) {
        expect(await horizontalBounds(page.locator(selector))).toEqual(landing);
      }
    };
    await page.goto(courses + "/courses");
    await checkFrame();
    await expect(page.locator(".courseCard .coverArt")).toHaveCount(2);
    await expect(page.locator(".courseHero")).toHaveCount(0);
    for (const slug of ["llm-fundamentals", "ai-engineering-crash-course"]) {
      await page.goto(courses + "/courses/" + slug);
      await expect(page.locator(".columns .checkout")).toBeVisible();
      await checkFrame();
      await expect(page.locator(".courseHero")).toHaveCount(0);
      if (slug === "llm-fundamentals") {
        await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
        await login(page, fixture.newcomer.email, request);
      }
      await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
      const article = page.getByRole("article");
      await expect(article.locator("figure")).toBeVisible();
      const account = page.locator("summary", { hasText: "Fiókom" });
      await expect(account).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await checkFrame();
      const first = await article.locator("h1").innerText();
      await page.getByRole("link", { name: "Összes fejezet" }).click();
      await expect(page).toHaveURL(
        courses + "/learn/" + slug + "?view=outline",
      );
      await expect(page.locator(".courseHero")).toBeVisible();
      await expect(account).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await checkFrame();
      await expect(page.locator(".checkout")).toHaveCount(0);
      const search = page.getByRole("searchbox", {
        name: "Keresés a leckékben",
      });
      await search.fill("nincs ilyen leckecím");
      await expect(
        page.getByText("Nincs találat.", { exact: true }),
      ).toBeVisible();
      await search.fill(first);
      await page
        .locator(".lessonList")
        .getByRole("link", { name: first })
        .first()
        .click();
      await expect(article.locator("h1")).toHaveText(first);
      await expect(
        page.getByRole("checkbox", { name: "Szöveg követése" }),
      ).toBeChecked();
      await page.getByRole("button", { name: "Következő mondat" }).click();
      await expect(article.locator(".passage mark")).toBeVisible();
      await page.getByRole("button", { name: "Némítás" }).click();
      await expect(
        page.getByRole("button", { name: "Hang bekapcsolása" }),
      ).toBeVisible();
      const standard = await horizontalBounds(article.locator(".reading"));
      await page.getByRole("button", { name: "Tananyag nagyítása" }).click();
      await expect(article.locator(".lessonTools")).toBeHidden();
      await expect(page.locator("header.bar")).toBeHidden();
      await expect(page.locator("#outline")).toBeHidden();
      expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();
      const large = await horizontalBounds(article.locator(".reading"));
      expect(large.right - large.left).toBeGreaterThan(
        standard.right - standard.left,
      );
      await page.keyboard.press("Escape");
      await expect(article.locator(".lessonTools")).toBeVisible();
      expect(await horizontalBounds(article.locator(".reading"))).toEqual(
        standard,
      );
      await article.getByText("Magyarázat", { exact: true }).click();
      await expect(article.locator("details p").first()).toBeVisible();
      await page.getByRole("link", { name: "Következő lecke" }).click();
      await expect(article.locator("h1")).not.toHaveText(first);
      const second = await article.locator("h1").innerText();
      const deep = page.url();
      expect(deep).toMatch(/\/learn\/[a-f0-9-]{36}\?lesson=[a-f0-9-]{36}/);
      await page.getByRole("link", { name: "Előző lecke" }).click();
      await expect(article.locator("h1")).toHaveText(first);
      const outline = page.getByRole("navigation", { name: "Tartalomjegyzék" });
      const toggle = page.getByRole("button", { name: "Tartalomjegyzék" });
      if (await toggle.isVisible()) {
        await article.locator(".lessonSteps").scrollIntoViewIfNeeded();
        await toggle.click();
      } else {
        await page
          .getByRole("button", { name: "Tanmenet összecsukása" })
          .click();
        await expect(outline).toBeHidden();
        await page.getByRole("button", { name: "Tanmenet kinyitása" }).click();
      }
      await expect(outline).toBeInViewport();
      await outline.getByRole("link", { name: second }).click();
      await expect(page).toHaveURL(deep);
      await page.goto(courses + "/library");
      await page.goto(deep);
      await expect(article.locator("h1")).toHaveText(second);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const header = page.locator("header.bar");
      await expect(page.locator("header")).toHaveCount(1);
      if (slug === "ai-engineering-crash-course") {
        await expect(
          page.getByRole("link", { name: "Engineering · Tanmenet" }),
        ).toHaveAttribute("href", "/learn/" + slug + "?view=outline#tanmenet");
      }
      await expect(header).toBeInViewport({ ratio: 1 });
      await expect(header.locator("nav a")).toHaveText([
        "Kurzusok",
        "Tanulmányaim",
        "Csapatom",
      ]);
      expect(await horizontalBounds(header.locator(".wrap"))).toEqual(landing);
      await expect(header.locator(`nav a[href="${home}"]`)).toHaveCount(0);
      await expect(account).toBeInViewport({ ratio: 1 });
      await account.click();
      await expect(
        page.getByRole("link", { name: "Tanúsítványaim" }),
      ).toBeInViewport({ ratio: 1 });
      await account.click();
      await header.getByRole("link", { name: "Welle főoldal" }).click();
      await expect(page).toHaveURL(home);
    }
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
