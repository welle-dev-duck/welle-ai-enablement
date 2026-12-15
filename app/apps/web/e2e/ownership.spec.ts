import { confirmAction } from "./confirm-action";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";
for (const transfer of [true, false])
  test(
    transfer
      ? "grant administration and transfer billing authority"
      : "confirm closure without invalidating the claimed license",
    async ({ page, browser, request }) => {
      test.setTimeout(80000);
      const fixture = await (
        await request.post(control + "/fixtures", { headers })
      ).json();
      const member = await browser.newPage();
      try {
        for (const [tab, email, n] of [
          [page, fixture.owner.email, 148],
          [member, fixture.member.email, 149],
        ] as const) {
          tab.setDefaultTimeout(11000);
          await tab.setExtraHTTPHeaders({
            "X-Forwarded-For": "198.19.190." + (transfer ? n : n + 2),
          });
          await tab.goto(courses + "/team");
          await login(tab, email, request);
        }
        const act = async (name: string) => {
          await Promise.all([
            confirmAction(page),
            page.waitForEvent("load"),
            page.getByRole("button", { name, exact: true }).click(),
          ]);
        };
        if (transfer) {
          await act("Adminisztrátorrá teszem");
          await expect(
            page.getByText("Adminisztrátori jog visszavonása"),
          ).toBeVisible();
          await act("Tulajdonjog átadása");
          await expect(page.locator("#roster")).toContainText(
            "Kilépés a csapatból",
          );
          await member.reload();
          await expect(
            member.getByRole("button", { name: "Tulajdonjog átadása" }),
          ).toBeVisible();
          expect(
            (
              await page.request.get(courses + "/api/courses/orders/team")
            ).status(),
          ).toBe(403);
          expect(
            (
              await member.request.get(courses + "/api/courses/orders/team")
            ).ok(),
          ).toBe(true);
        } else {
          await page.goto(courses + "/courses/llm-fundamentals?seats=3");
          await page
            .getByRole("button", { name: "Vásárlás szimulálása" })
            .click();
          const link = await page
            .getByLabel("Aktiválási hivatkozás")
            .inputValue();
          await member.goto(link);
          await member
            .getByRole("button", { name: "Kurzus aktiválása" })
            .click();
          await expect(member.locator(".lessonPlayer h1")).toBeVisible();
          await page.locator("#roster summary").click();
          await expect(
            page.getByRole("button", { name: "Csapat végleges törlése" }),
          ).toBeDisabled();
          await page
            .getByLabel("Írd be a csapat pontos nevét")
            .fill("Test Workshop");
          await act("Csapat végleges törlése");
          expect(await readAccount(page, "auth/organization/list")).toEqual([]);
          await member.reload();
          await expect(member.locator(".lessonPlayer h1")).toBeVisible();
          expect(await readAccount(page, "courses/orders")).toHaveLength(1);
        }
      } finally {
        await member.close();
        await request.delete(control + "/fixtures/" + fixture.id, { headers });
      }
    },
  );
