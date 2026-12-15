import { test, expect } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";

test("the administrator requests seats, the owner reviews and pays once", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const seed = await request.post(control + "/fixtures", { headers });
  const fixture = await seed.json();
  const admin = await browser.newPage();
  try {
    page.setDefaultTimeout(12000);
    admin.setDefaultTimeout(12000);
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.46" });
    await admin.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.47" });
    await page.goto(courses + "/library");
    await login(page, fixture.owner.email, request);
    const members = await readAccount(
      page,
      "auth/organization/list-members?organizationId=" + fixture.organizationId,
    );
    const memberId = members.members.find(
      (member: { userId: string }) => member.userId === fixture.member.id,
    ).id;
    const promoted = await page.request.post(
      courses + "/api/auth/organization/update-member-role",
      {
        headers: { Origin: courses },
        data: {
          organizationId: fixture.organizationId,
          memberId,
          role: "admin",
        },
      },
    );
    expect(promoted.ok()).toBe(true);
    await admin.goto(courses + "/courses/llm-fundamentals?seats=8");
    await admin.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(admin, fixture.member.email, request);
    await admin.getByRole("button", { name: "Helyek igénylése" }).click();
    await expect(admin.getByText("8 hely igényelve")).toBeVisible();
    await expect(admin.getByText("Csapat vásárlásai")).toHaveCount(0);
    await page.goto(courses + "/team");
    await page.getByRole("link", { name: "Igény áttekintése" }).click();
    await expect(page.getByRole("spinbutton")).toHaveValue("8");
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.getByText("8 szabad hely")).toBeVisible();
    await expect(page.getByText("8 hely igényelve")).toHaveCount(0);
    await admin.reload();
    await expect(admin.getByText("8 szabad hely")).toBeVisible();
  } finally {
    await admin.close();
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
