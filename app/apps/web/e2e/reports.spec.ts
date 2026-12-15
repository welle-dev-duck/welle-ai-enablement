import { confirmAction } from "./confirm-action";
import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";
test("team counts stay visible after filtering and removing a learner", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  const member = await browser.newPage();
  try {
    for (const [tab, email, n] of [
      [page, fixture.owner.email, 152],
      [member, fixture.member.email, 153],
    ] as const) {
      tab.setDefaultTimeout(11000);
      await tab.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190." + n });
      await tab.goto(courses + "/team");
      await login(tab, email, request);
    }
    await page.goto(courses + "/courses/llm-fundamentals?seats=3");
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await member.goto(
      await page.getByLabel("Aktiválási hivatkozás").inputValue(),
    );
    await member.getByRole("button", { name: "Kurzus aktiválása" }).click();
    await member.getByRole("button", { name: "Lecke befejezése" }).click();
    await expect(
      member.getByText("Lecke teljesítve", { exact: true }),
    ).toBeVisible();
    await page.reload();
    const report = page.locator("#report");
    await expect(report.locator("article")).toContainText(fixture.member.email);
    await expect(report).toContainText("Folyamatban · 4%");
    await report.getByLabel("Tanulási állapot").selectOption("completed");
    await report.getByRole("button", { name: "Szűrés" }).click();
    await expect(report).toContainText("Nincs megjeleníthető tanuló");
    await page.getByRole("link", { name: "Saját hely aktiválása" }).click();
    await page.getByRole("button", { name: "Kurzus aktiválása" }).click();
    await page.getByRole("button", { name: "Lecke befejezése" }).click();
    await expect(
      page.getByText("Lecke teljesítve", { exact: true }),
    ).toBeVisible();
    await page.goto(courses + "/team?status=started&limit=1");
    await expect(report.locator("article")).toHaveCount(1);
    const first = await report.locator("article strong").innerText();
    await report.getByRole("link").last().click();
    await expect(report.locator("article strong")).not.toHaveText(first);
    const second = await report.locator("article strong").innerText();
    await expect(report.locator("a[download]")).toHaveAttribute(
      "href",
      new RegExp("expectedTeam=" + fixture.organizationId),
    );
    const download = page.waitForEvent("download");
    await report
      .getByRole("link", { name: "Szűrt riport letöltése CSV-ben" })
      .click();
    const csv = await readFile(await (await download).path(), "utf8");
    expect(csv.trim().split("\r\n")).toHaveLength(3);
    expect(csv).toContain(first);
    expect(csv).toContain(second);
    expect(csv).not.toContain("jegyzet");
    await page.goto(courses + "/team");
    await Promise.all([
      confirmAction(page),
      page.waitForEvent("load"),
      page.getByRole("button", { name: "Tag eltávolítása" }).click(),
    ]);
    await expect(report).not.toContainText(fixture.member.email);
    await expect(report).toContainText(
      "3 vásárolt hely · 2 aktivált · 1 szabad",
    );
  } finally {
    await member.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
