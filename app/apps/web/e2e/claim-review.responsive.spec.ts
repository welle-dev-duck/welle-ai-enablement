import { confirmAction } from "./confirm-action";
import { test, expect } from "@playwright/test";
import { courses, control, login, headers, readAccount } from "./course-login";

test("review, change identity and handle a rotated link without spending another seat", async ({
  page,
  browser,
  request,
}, info) => {
  test.setTimeout(80000);
  const learner = await browser.newPage({
    viewport: info.project.use.viewport,
  });
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 85 : 82;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    await learner.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + (client + 1),
    });
    await page.goto(courses + "/courses/llm-fundamentals?seats=2");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    const link = page.getByLabel("Aktiválási hivatkozás");
    const old = await link.inputValue();
    await learner.goto(old);
    await login(learner, fixture.outsider.email, request);
    await expect(learner.getByText(/Külsősként/)).toBeVisible();
    await learner.getByRole("link", { name: "Másik fiókot használok" }).click();
    await login(learner, fixture.newcomer.email, request);
    await expect(
      learner
        .getByText(fixture.newcomer.email, { exact: true })
        .filter({ visible: true }),
    ).toBeVisible();
    const change = async (name: string) => {
      await Promise.all([
        confirmAction(page),
        page.waitForEvent("load"),
        page.getByRole("button", { name, exact: true }).click(),
      ]);
    };
    await change("Letiltás");
    const activate = learner.getByRole("button", { name: "Kurzus aktiválása" });
    await activate.click();
    await expect(learner.getByText(/letiltotta/)).toBeVisible();
    await change("Új hivatkozás");
    await expect(page.getByText("2 szabad hely")).toBeVisible();
    await learner.goto(old);
    await expect(learner.getByText(/lecserélték/)).toBeVisible();
    const replacement = await link.inputValue();
    await learner.goto(replacement);
    await activate.click();
    await expect(learner).toHaveURL(courses + "/learn/llm-fundamentals");
    await learner.goto(replacement);
    await expect(learner).toHaveURL(courses + "/learn/llm-fundamentals");
    expect(await readAccount(learner, "auth/organization/list")).toEqual([]);
    await page.reload();
    await expect(page.getByText("1 szabad hely")).toBeVisible();
  } finally {
    await learner.close();
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
