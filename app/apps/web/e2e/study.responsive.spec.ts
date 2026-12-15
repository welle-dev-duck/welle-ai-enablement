import { confirmAction } from "./confirm-action";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

for (const slug of ["llm-fundamentals", "ai-engineering-crash-course"])
  test(
    "private Markdown and passage bookmarks persist across devices and remain personal for " +
      slug,
    async ({ page, browser, request }, info) => {
      test.setTimeout(80000);
      const fixture = await (
        await request.post(control + "/fixtures", { headers })
      ).json();
      const other = await browser.newPage({
        viewport: info.project.use.viewport,
      });
      const next = await browser.newPage({
        viewport: info.project.use.viewport,
      });
      try {
        const client =
          (info.project.name === "mobile-chromium" ? 114 : 110) +
          (slug === "llm-fundamentals" ? 0 : 65);
        for (const [i, p] of [page, other, next].entries()) {
          p.setDefaultTimeout(11000);
          await p.setExtraHTTPHeaders({
            "X-Forwarded-For": "198.19.190." + (client + i),
          });
        }
        for (const [i, p] of [page, other].entries()) {
          await p.goto(courses + "/courses/" + slug);
          await p.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
          await login(
            p,
            i ? fixture.owner.email : fixture.newcomer.email,
            request,
            0,
          );
          await p.getByRole("button", { name: "Vásárlás szimulálása" }).click();
          await p
            .getByRole("button", { name: "Saját jegyzetek és könyvjelzők" })
            .click();
          await expect(
            p.getByText("Ehhez a leckéhez még nincs mentésed."),
          ).toBeVisible();
        }
        const note =
          "**Titkos példa** <img src=x onerror=alert(1)> [link](javascript:alert())";
        await page.getByLabel("Saját szöveg").fill(note);
        await page.getByRole("button", { name: "Mentés", exact: true }).click();
        await expect(page.locator(".studyEntry strong")).toHaveText(
          "Titkos példa",
        );
        await expect(
          page.locator(".studyEntry img,.studyEntry a[href^=javascript]"),
        ).toHaveCount(0);
        await page.getByLabel("Bejegyzés típusa").selectOption("bookmark");
        await page.getByLabel("Bekezdés").selectOption("2");
        await page.getByLabel("Saját szöveg").fill("Olvasd át újra");
        await page.getByRole("button", { name: "Mentés", exact: true }).click();
        await expect(page.locator(".studyEntry")).toHaveCount(2);
        await other.reload();
        await other
          .getByRole("button", { name: "Saját jegyzetek és könyvjelzők" })
          .click();
        await expect(
          other.getByText("Ehhez a leckéhez még nincs mentésed."),
        ).toBeVisible();
        await next.goto(courses + "/library");
        await login(next, fixture.newcomer.email, request, 1);
        await next.locator('a[href*="/learn/"]').first().click();
        await next
          .getByRole("button", { name: "Saját jegyzetek és könyvjelzők" })
          .click();
        await expect(next.locator(".studyEntry strong")).toHaveText(
          "Titkos példa",
        );
        const bookmark = next
          .locator(".studyEntry")
          .filter({ hasText: "Olvasd át újra" });
        await bookmark.getByRole("button", { name: "Ugrás a részhez" }).click();
        await expect(next.locator('[data-passage="2"]')).toBeInViewport();
        await next.getByLabel("Saját szöveg").fill("Piszkozat");
        await next.locator(".lessonRail a.back").click();
        await confirmAction(next, false);
        await expect(next.getByLabel("Saját szöveg")).toHaveValue("Piszkozat");
        await bookmark.getByRole("button", { name: "Szerkesztés" }).click();
        await confirmAction(next, false);
        await expect(next.getByLabel("Saját szöveg")).toHaveValue("Piszkozat");
        await bookmark.getByRole("button", { name: "Szerkesztés" }).click();
        await confirmAction(next);
        await next.getByLabel("Saját szöveg").fill("Kész");
        await next.getByRole("button", { name: "Mentés", exact: true }).click();
        await next
          .locator(".studyEntry")
          .filter({ hasText: "Kész" })
          .getByRole("button", { name: "Törlés" })
          .click();
        await confirmAction(next, false);
        await expect(next.locator(".studyEntry")).toHaveCount(2);
        await next
          .locator(".studyEntry")
          .filter({ hasText: "Kész" })
          .getByRole("button", { name: "Törlés" })
          .click();
        await confirmAction(next);
        await expect(next.locator(".studyEntry")).toHaveCount(1);
        await next
          .locator(".studyEntry")
          .getByRole("button", { name: "Törlés" })
          .click();
        await confirmAction(next);
        await expect(
          next.getByText("Ehhez a leckéhez még nincs mentésed."),
        ).toBeVisible();
      } finally {
        await next.close();
        await other.close();
        await request.delete(control + "/fixtures/" + fixture.id, { headers });
      }
    },
  );
