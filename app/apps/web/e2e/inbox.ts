import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { control, headers, courses } from "./course-login";
export async function assertNotice(
  page: Page,
  request: APIRequestContext,
  email: string,
  subject: string,
  index = 0,
) {
  await page.goto(courses + "/inbox");
  const link = page
    .getByRole("link", { name: subject, exact: true })
    .nth(index);
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  expect(href).toBeTruthy();
  const target = new URL(href!, courses).href;
  await expect
    .poll(
      async () => {
        const messages: { subject: string; text: string }[] = await (
          await request.get(control + "/mail?to=" + encodeURIComponent(email), {
            headers,
          })
        ).json();
        return messages.filter(
          (m) => m.subject === "Welle · " + subject && m.text.includes(target),
        ).length;
      },
      { timeout: 15000 },
    )
    .toBe(1);
  await link.click();
  return target;
}
