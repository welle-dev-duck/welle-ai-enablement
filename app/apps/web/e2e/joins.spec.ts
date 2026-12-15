import { assertNotice } from "./inbox";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";
test("a learner applies again after refusal and joins on approval", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  const applicant = await browser.newPage();
  applicant.setDefaultTimeout(11000);
  try {
    for (const [tab, email, n] of [
      [page, fixture.owner.email, 142],
      [applicant, fixture.newcomer.email, 143],
    ] as const) {
      await tab.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190." + n });
      await tab.goto(courses + "/team");
      await login(tab, email, request);
    }
    await page.getByRole("button", { name: "Csapatkód megjelenítése" }).click();
    const code = await page.getByLabel("A csapat kódja").inputValue();
    for (const approve of [false, true]) {
      if (approve) await applicant.goto(courses + "/team");
      await applicant.getByLabel("Csatlakozási kód").fill(code);
      await applicant
        .getByRole("button", { name: "Csatlakozás kérése" })
        .click();
      await expect(applicant.locator("#joins")).toContainText(
        "Jóváhagyásra vár",
      );
      await assertNotice(
        page,
        request,
        fixture.owner.email,
        "Új csatlakozási kérelem",
      );
      await expect(page.locator("#applications")).toContainText(
        fixture.newcomer.email,
      );
      await page
        .getByRole("button", {
          name: approve ? "Jóváhagyás" : "Elutasítás",
          exact: true,
        })
        .click();
      await expect(page.locator("#applications")).not.toContainText(
        "Jóváhagyásra vár",
      );
      await assertNotice(
        applicant,
        request,
        fixture.newcomer.email,
        approve ? "Jóváhagyták a kérelmedet" : "Elutasították a kérelmedet",
      );
      await expect(applicant.locator("#joins")).toContainText(
        approve ? "Jóváhagyva" : "Elutasítva",
      );
      expect(
        await readAccount(applicant, "auth/organization/list"),
      ).toHaveLength(approve ? 1 : 0);
    }
    expect(await readAccount(applicant, "courses/library")).toEqual([]);
  } finally {
    await applicant.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
