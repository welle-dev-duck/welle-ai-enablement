import { expect } from "@playwright/test";
import { test } from "./with-fixture";

test.use({ reducedMotion: "reduce" });

for (const [section, program] of [
  ["index", "Még keresem a megfelelő programot"],
  ["engineering", "Welle Engineering · Online kurzus"],
  ["management", "Workflow Design · 2 × 1 nap"],
  ["executive", "CEO Private · 30 nap"],
  ["automatizalas", "Felmérés és kivitelezés · Két döntési pont"],
] as const) {
  test(`a visitor can send an inquiry from ${section} without signing in`, async ({
    page,
    fixture,
  }) => {
    await page.goto(section === "index" ? "/" : "/" + section);
    if (section === "index") {
      await page
        .locator("footer")
        .getByRole("button", { name: "Beszéljünk" })
        .click();
    } else {
      const offer = page.locator("#offers > details").last();
      if ((await offer.getAttribute("open")) === null)
        await offer.locator("summary").click();
      await offer.getByRole("button", { name: "Érdekel" }).click();
    }

    const form = page.getByRole("dialog");
    await expect(form.getByLabel("Ami érdekel")).toHaveValue(program);
    const email = form.getByLabel("E-mail-címed");
    const task = form.getByLabel("A feladat röviden");
    const submit = form.getByRole("button", { name: "Érdeklődés elküldése" });
    await task.fill("  Négy fő képzését tervezzük.  ");
    await email.fill("hibás");
    await submit.click();
    await expect(email).toBeFocused();
    await email.fill(fixture.customerEmail);
    const submitted = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/inquiries") &&
        response.request().method() === "POST",
    );
    await submit.click();
    const response = await submitted;
    expect(response.status()).toBe(204);
    expect(response.request().postDataJSON()).toEqual({
      page: section,
      program,
      email: fixture.customerEmail,
      task: "Négy fő képzését tervezzük.",
    });
    await expect(form.getByRole("status")).toContainText(
      "Megkaptuk az érdeklődésedet",
    );
    await form.getByRole("button", { name: "Bezárás" }).click();
    await page
      .locator("footer")
      .getByRole("button", { name: "Beszéljünk" })
      .click();
    await expect(email).toHaveValue("");
    await expect(task).toHaveValue("");
  });
}
