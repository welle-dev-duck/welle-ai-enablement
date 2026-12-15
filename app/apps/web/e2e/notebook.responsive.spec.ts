import { test, expect } from "@playwright/test";
import { courses, control, login, headers } from "./course-login";
import {
  goToEngineeringLesson,
  openChapterQuiz,
  returnToLesson,
} from "./engineering-progress";

test("the illustrated notebook keeps its terminal, section navigation and local exercises", async ({
  page,
  request,
}, info) => {
  test.setTimeout(80000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "mobile-chromium"
          ? "198.19.190.220"
          : "198.19.190.221",
    });
    await page.goto(courses + "/courses/ai-engineering-crash-course");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.newcomer.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    const notes = page.getByRole("button", {
      name: "Képes jegyzet",
      exact: true,
    });
    await expect(page.locator(".lessonTree .macShell")).toBeVisible();
    await page.getByRole("button", { name: "Felolvasás beállításai" }).click();
    const settings = page.getByRole("dialog");
    await expect(settings.getByRole("combobox")).toHaveCount(2);
    await settings.getByRole("button", { name: "Bezárás" }).click();
    await notes.click();
    const book = page.locator("#notebook");
    await expect(book.locator(".macScene").first()).toBeVisible();
    await expect(page.locator(".narration")).toBeHidden();
    await book.getByRole("button", { name: "to-spec", exact: true }).click();
    await expect(book.locator(".nbExample")).toContainText("Write a spec");
    await book.getByRole("button", { name: /Melyik agentet/ }).click();
    await book.getByRole("button", { name: "Codex", exact: true }).click();
    await expect(book.locator("#nbCli")).toHaveText("codex");
    await book.getByRole("button", { name: "5 csillag" }).click();
    await expect(book.locator(".nbVote output")).toContainText("4,67");
    await goToEngineeringLesson(page, 3);
    await expect(book.locator(".nbSteps")).toBeVisible();
    const header = page.locator(".engineeringHeader");
    await expect(header).toBeInViewport({ ratio: 1 });
    await book.getByRole("button", { name: "Kellékek", exact: true }).click();
    await expect(
      book.locator(".nbScreen .nbStack > :not([inert])"),
    ).toContainText("npm install");
    await book
      .getByRole("button", { name: "Belépés a cadence mappába" })
      .click();
    await book.getByRole("button", { name: "Tartalom listázása" }).click();
    await expect(book.locator(".nbLab pre")).toContainText("package.json");
    await expect(book.locator(".nbLab .macScene")).toHaveCSS(
      "background-image",
      /notebook-wallpaper\.webp/,
    );
    expect(
      await book.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    await book
      .getByRole("button", { name: "Teljes lecke és felolvasás" })
      .click();
    await expect(page.locator(".narration")).toBeVisible();
    await expect(page.locator(".transcript .passage").nth(1)).toContainText(
      "A munka nagy része terminálban",
    );
    if (info.project.name === "chromium")
      await page.setViewportSize({ width: 2534, height: 1304 });
    const practice = page
      .locator(".practice")
      .filter({ hasText: "Mit mutat a Packages installed üzenet?" });
    const answer = practice.locator("label").first();
    await expect(answer).toBeVisible();
    await answer.scrollIntoViewIfNeeded();
    await goToEngineeringLesson(page, 2);
    await expect(header).toBeInViewport({ ratio: 1 });
    await goToEngineeringLesson(page, 3);
    await expect(header).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".transcript .passage").first()).toBeInViewport();
    const layout = await answer.evaluate((el) => ({
      radio: el.querySelector("input")!.getBoundingClientRect().width,
      text: el.querySelector("span")!.getBoundingClientRect().width,
      width: el.clientWidth,
      height: el.clientHeight,
    }));
    expect.soft(layout.radio).toBeLessThan(30);
    expect.soft(layout.text).toBeGreaterThan(layout.width * 0.6);
    expect.soft(layout.height).toBeLessThan(115);
    const toggle = page.getByRole("button", {
      name: "Tartalomjegyzék",
      exact: true,
    });
    if (await toggle.isVisible()) await toggle.click();
    await expect(page.locator("#outline section")).toHaveCount(1);
    await expect(page.locator("#outline a:not(.chapterQuiz)")).toHaveCount(9);
    await expect(page.locator("#outline h3")).toHaveText("Mielőtt elkezdjük");
    const quiz = page.locator("#outline .chapterQuiz");
    const gap = await quiz.evaluate(
      (el) =>
        el.getBoundingClientRect().top -
        el.previousElementSibling!.getBoundingClientRect().bottom,
    );
    expect(gap).toBeLessThan(12);
    const currentQuiz = page.locator('[data-assessment="quiz"]');
    await expect(currentQuiz).toHaveCount(0);
    const lessonUrl = page.url();
    await quiz.click();
    await expect(page).toHaveURL(/&view=quiz$/);
    await expect(page.locator(".lessonPlayer")).toHaveCount(0);
    await expect(page.locator(".quizPage h1")).toHaveText(
      "Mielőtt elkezdjük · Kvíz",
    );
    await expect(currentQuiz).toHaveCount(1);
    await expect(page.locator('[data-assessment="final"]')).toHaveCount(0);
    const questions = currentQuiz.locator("fieldset");
    const expectQuizStart = async () => {
      await expect(questions).toHaveCount(9);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await expect(questions.first().locator("legend")).toBeInViewport({
        ratio: 1,
      });
    };
    await expectQuizStart();
    await questions.last().scrollIntoViewIfNeeded();
    await page.reload();
    await expectQuizStart();
    await returnToLesson(page);
    await expect(page).toHaveURL(lessonUrl);
    await notes.click();
    await openChapterQuiz(page);
    await expectQuizStart();
    await returnToLesson(page);
    await expect(book).toBeVisible();
    await page.getByRole("button", { name: "Tananyag", exact: true }).click();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await goToEngineeringLesson(page, 4);
    await page.reload();
    const reference = page
      .locator('.passage[data-kind="question"] .term')
      .first();
    await reference.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Vissza a leckéhez" }).click();
    await expect(reference).toBeFocused();
    expect(errors).toEqual([]);
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
