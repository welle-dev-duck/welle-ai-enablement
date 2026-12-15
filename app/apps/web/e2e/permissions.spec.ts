import { confirmAction } from "./confirm-action";
import { test, expect } from "@playwright/test";
import { control, headers } from "./course-login";
import { staffLogin, lookup } from "./staff-login";
test("revocation takes effect for an already signed in support specialist", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const fixture = await (
    await request.post(control + "/fixtures?staff=1", { headers })
  ).json();
  const agent = await browser.newPage();
  try {
    await staffLogin(agent, request, fixture.newcomer.email, 156);
    await lookup(agent, fixture.owner.email);
    await expect(
      agent.getByRole("button", { name: "Fiók felfüggesztése" }),
    ).toHaveCount(0);
    await staffLogin(page, request, fixture.outsider.email, 157);
    await lookup(page, fixture.newcomer.email);
    await page
      .getByRole("button", { name: "Munkatársi hozzáférés visszavonása" })
      .click();
    await confirmAction(page);
    await expect(page.locator("#audit")).toContainText(
      "Munkatársi hozzáférés visszavonása",
    );
    await agent.reload();
    await expect(agent.locator("main")).toContainText("nincs jogosultságod");
    await expect(agent.locator("main")).not.toContainText(fixture.owner.email);
    for (const label of ["Fiók felfüggesztése", "Fiók visszaállítása"]) {
      await page.getByRole("button", { name: label }).click();
      await confirmAction(page);
      await expect(page.locator("#audit")).toContainText(label);
    }
  } finally {
    await agent.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
