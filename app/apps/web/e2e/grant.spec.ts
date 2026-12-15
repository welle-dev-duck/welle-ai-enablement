import { confirmAction } from "./confirm-action";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";
import { staffLogin, lookup } from "./staff-login";
test("grant lifetime access without charging the recipient", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const fixture = await (
    await request.post(control + "/fixtures?staff=1", { headers })
  ).json();
  const member = await browser.newPage();
  try {
    const email = fixture.member.email;
    await member.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.159" });
    await member.goto(courses + "/library");
    await login(member, email, request);
    await staffLogin(page, request, fixture.outsider.email, 158);
    await lookup(page, email);
    await page.getByLabel("Az engedélyezés indoka").fill("Ösztöndíj");

    await page
      .getByRole("button", { name: "Díjmentes hozzáférés megadása" })
      .click();
    const message = await confirmAction(page);
    await expect(page.locator("#audit")).toContainText(
      "Díjmentes hozzáférés megadása",
    );
    expect(message).toContain(email);
    expect(message).toContain("LLM-ek és AI-harness-ek");
    await member.reload();
    await member.locator(".courseCard").click();
    await expect(member.locator(".lessonPlayer h1")).toHaveText(
      "Mit lát a nyelvi modell?",
    );
    expect(await readAccount(member, "courses/orders")).toEqual([]);
  } finally {
    await member.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
