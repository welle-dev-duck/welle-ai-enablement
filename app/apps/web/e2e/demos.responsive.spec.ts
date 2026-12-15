import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";

test("edit simulated tokens, exceed a context limit and decline or approve a tool", async ({
  page,

  request,
}, info) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    const client = info.project.name === "mobile-chromium" ? 125 : 124;
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": "198.19.190." + client,
    });
    const slug = "llm-fundamentals";
    await page.goto(courses + "/courses/" + slug);
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();

    const tokens = page.locator('[data-demo="tokens"]').first();
    await tokens.getByLabel("Próbaszöveg").fill("Egy kis tó.");
    await expect(tokens.locator("output")).toContainText("4 token");
    await tokens.getByLabel("Próbaszöveg").fill("Egy kis tó. Kék.");
    await expect(tokens.locator("output")).toContainText("6 token");
    await tokens.getByRole("button", { name: "Alaphelyzet" }).click();
    await expect(tokens.getByLabel("Próbaszöveg")).not.toHaveValue(
      "Egy kis tó. Kék.",
    );
    const context = page.locator('[data-demo="context"]').first();
    for (let i = 0; i < 4; i++)
      await context.getByRole("button", { name: "Új üzenet" }).click();
    await expect(context.getByRole("status")).toContainText("kiesett");
    await context.getByRole("button", { name: "Alaphelyzet" }).click();
    await expect(context.locator("li")).toHaveCount(0);
    const proposal = page.locator('[data-demo="approval"]').first();
    await proposal.getByRole("button", { name: "Elutasítás" }).click();
    await expect(proposal.getByRole("status")).toContainText("elutasítottad");
    await proposal.getByRole("button", { name: "Alaphelyzet" }).click();
    await proposal.getByRole("button", { name: "Jóváhagyás" }).click();
    await expect(proposal.getByRole("status")).toContainText("jóváhagytad");
    await proposal.getByRole("button", { name: "Alaphelyzet" }).click();
    await expect(
      proposal.getByRole("button", { name: "Elutasítás" }),
    ).toBeEnabled();
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
