import { expect, type Page } from "@playwright/test";

export async function goToEngineeringLesson(page: Page, number: number) {
  const numberText = String(number).padStart(2, "0");
  const inChapter = page.locator("#outline a").filter({
    has: page
      .locator("span")
      .filter({ hasText: new RegExp("^" + numberText + "$") }),
  });
  const local = (await inChapter.count()) > 0;
  if (local) {
    const toggle = page.getByRole("button", {
      name: "Tartalomjegyzék",
      exact: true,
    });
    if (await toggle.isVisible()) await toggle.click();
  } else {
    await page
      .getByRole("link", { name: "Összes fejezet", exact: true })
      .click();
  }
  const link = local
    ? inChapter
    : page.locator(".lessonList a").nth(number - 1);
  if (!local) {
    const section = page.locator(".lessonList details").filter({
      has: page
        .locator("a span")
        .filter({ hasText: new RegExp("^" + numberText + "$") }),
    });
    if ((await section.getAttribute("open")) === null)
      await section.locator("summary").click();
  }
  const href = await link.getAttribute("href");
  await link.click();
  await expect(page).toHaveURL(new URL(href!, page.url()).href);
  await expect(page.locator("#outline a[aria-current=page]")).toHaveAttribute(
    "href",
    href!,
  );
}

export async function openChapterQuiz(page: Page) {
  const toggle = page.getByRole("button", {
    name: "Tartalomjegyzék",
    exact: true,
  });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("link", { name: /Fejezetzáró kvíz/ }).click();
  await expect(page.locator(".quizPage")).toBeVisible();
}

export async function returnToLesson(page: Page) {
  await page.getByRole("link", { name: "Vissza a leckéhez" }).first().click();
  await expect(page.locator(".lessonPlayer")).toBeVisible();
}

export async function finishEngineeringMilestones(page: Page) {
  await expect(page.locator(".lessonPlayer h1")).toHaveText("Merre tartunk");
  const sequences: Record<number, string> = {
    29: "3241",
    31: "2341",
    32: "4312",
    41: "2341",
    43: "1432",
    47: "2134",
    52: "2314",
  };
  const exercises = new Map<number, number>([
    [33, 2],
    [35, 1],
    [41, 2],
    [43, 1],
    [53, 0],
    [58, 1],
    [61, 2],
  ]);
  for (const number of [29, 31, 32, 33, 35, 41, 43, 47, 51, 52, 53, 58, 61]) {
    await goToEngineeringLesson(page, number);
    if (sequences[number]) {
      const sequence = page.locator('.practice[data-mode="sequence"]');
      for (const i of sequences[number])
        await sequence.locator('[data-step="' + i + '"]').click();
      await sequence
        .getByRole("button", { name: "Ellenőrzés", exact: true })
        .click();
      await expect(sequence).toContainText("Minden ellenőrzés sikerült.");
    }
    if (number === 51) {
      const spec = page.locator('.practice[data-mode="spec"]');
      for (const choice of await spec.getByRole("combobox").all())
        await choice.selectOption("1");
      await spec
        .getByRole("button", { name: "Ellenőrzés", exact: true })
        .click();
      await expect(spec).toContainText("Minden ellenőrzés sikerült.");
    }
    const answer = exercises.get(number);
    if (answer !== undefined) {
      const lab = page
        .locator(".practice")
        .filter({ has: page.locator("code") })
        .first();
      await lab.getByRole("radio").nth(answer).check();
      await lab.getByRole("button", { name: "Ellenőrzés" }).click();
      await expect(lab).toContainText("Minden ellenőrzés sikerült.");
    }
    await page.getByRole("button", { name: "Lecke befejezése" }).click();
    await expect(
      page.getByText("Lecke teljesítve", { exact: true }),
    ).toBeVisible();
  }
  await goToEngineeringLesson(page, 28);
  await openChapterQuiz(page);
  await take(
    page,
    "quiz",
    [2, 1, 2, 0, 1, 0, 2, 2, 2, 1, 2, 3, 3, 3, 3, 0, 1, 2, 3, 0, 1],
  );
  await returnToLesson(page);
  await goToEngineeringLesson(page, 40);
  await openChapterQuiz(page);
  await take(
    page,
    "quiz",
    [1, 0, 2, 2, 2, 0, 1, 2, 2, 2, 2, 2, 1, 2, 1, 0, 2, 0, 0, 0],
  );
  await returnToLesson(page);
  await goToEngineeringLesson(page, 49);
}

export const engineeringAnswers = [
  2, 1, 2, 2, 1, 2, 1, 1, 1, 0, 2, 0, 0, 1, 2, 2, 1, 2, 0, 2,
];
export async function take(
  page: Page,
  kind: string,
  answers: number[],
  index = 0,
) {
  const panel = page.locator('[data-assessment="' + kind + '"]').nth(index);
  if (await panel.locator("summary").count())
    await panel.locator("summary").click();
  for (const [i, n] of answers.entries())
    await panel.locator("fieldset").nth(i).getByRole("radio").nth(n).check();
  await panel.getByRole("button", { name: "Válaszok beküldése" }).click();
  await expect(panel.locator(".attempt").first()).toContainText("100%");
}
