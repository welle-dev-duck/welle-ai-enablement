import { confirmAction } from "./confirm-action";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";
for (const remove of [true, false])
  test(
    remove
      ? "remove a member without reclaiming a seat"
      : "leave the team and retain the activated course",
    async ({ page, browser, request }) => {
      test.setTimeout(80000);
      const fixture = await (
        await request.post(control + "/fixtures", { headers })
      ).json();
      const member = await browser.newPage();
      try {
        for (const [tab, email, n] of [
          [page, fixture.owner.email, 144],
          [member, fixture.member.email, 145],
        ] as const) {
          tab.setDefaultTimeout(11000);
          await tab.setExtraHTTPHeaders({
            "X-Forwarded-For": "198.19.190." + (remove ? n : n + 2),
          });
          await tab.goto(courses + "/team");
          await login(tab, email, request);
        }
        await page.goto(courses + "/courses/llm-fundamentals");
        await page.getByRole("checkbox").check();
        await page
          .getByRole("button", { name: "Vásárlás szimulálása" })
          .click();
        await member.goto(
          await page.getByLabel("Aktiválási hivatkozás").inputValue(),
        );
        await member.getByRole("button", { name: "Kurzus aktiválása" }).click();
        await expect(member.locator(".lessonPlayer h1")).toBeVisible();
        await member.goto(courses + "/team");
        const actor = remove ? page : member;
        const button = actor.getByRole("button", {
          name: remove ? "Tag eltávolítása" : "Kilépés a csapatból",
          exact: true,
        });
        await button.click();
        await confirmAction(actor, false);
        await expect(button).toBeVisible();
        await Promise.all([
          confirmAction(actor),
          actor.waitForEvent("load"),
          button.click(),
        ]);
        await expect
          .poll(async () => await readAccount(member, "auth/organization/list"))
          .toEqual([]);
        if (!remove) await page.reload();
        await expect(page.getByText("4 szabad hely")).toBeVisible();
        await member.goto(courses + "/learn/llm-fundamentals");
        await expect(member.locator(".lessonPlayer h1")).toBeVisible();
      } finally {
        await member.close();
        await request.delete(control + "/fixtures/" + fixture.id, { headers });
      }
    },
  );
