import { confirmAction } from "./confirm-action";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";
import { admin, staffLogin, lookup } from "./staff-login";
test("support replaces an active link and reviews the audit separately from the team", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const fixture = await (
    await request.post(control + "/fixtures?staff=1", { headers })
  ).json();
  const buyer = await browser.newPage();
  buyer.setDefaultTimeout(11000);
  try {
    await buyer.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.154" });
    await buyer.goto(courses + "/courses/llm-fundamentals?seats=3");
    await buyer.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(buyer, fixture.owner.email, request);
    await buyer.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    const link = await buyer.getByLabel("Aktiválási hivatkozás").inputValue();
    await buyer.goto(admin);
    await expect(buyer.locator("main")).toContainText("nincs jogosultságod");
    await staffLogin(page, request, fixture.newcomer.email, 155);
    await lookup(page, fixture.owner.email);
    await expect(page.locator("main")).toContainText("3 szabad hely");
    await page.getByRole("button", { name: "Új aktiválási link" }).click();
    await confirmAction(page);
    const fresh = await page.getByLabel("Új hivatkozás").inputValue();
    expect(fresh).not.toBe(link);
    await expect(page.locator("#audit")).toContainText(
      "Aktiválási link cseréje",
    );
    await expect(page.locator("#audit")).not.toContainText(
      fresh.split("/").at(-1)!,
    );
    await buyer.goto(courses + "/team");
    await expect(buyer.getByLabel("Aktiválási hivatkozás")).toHaveValue(fresh);
  } finally {
    await buyer.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
