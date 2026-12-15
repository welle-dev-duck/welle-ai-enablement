import { expect, type Page, type APIRequestContext } from "@playwright/test";
export const courses = "http://courses.localhost:4301";
export const control = "http://127.0.0.1:4300/__e2e";
export const auth = "http://auth.localhost:4301";
export const headers = {
  authorization: "Bearer " + process.env.E2E_CONTROL_TOKEN,
};
export async function login(
  tab: Page,
  email: string,
  request: APIRequestContext,
  messageIndex = 0,
) {
  await expect(tab).toHaveURL(new RegExp("^" + auth + "/auth/sign-in"));
  await tab.locator("#email").fill(email);
  await tab.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
  await enterCode(tab, email, request, messageIndex);
  await expect(tab).toHaveURL(
    new RegExp(
      "^" +
        courses +
        "/(courses/|redeem/|team|inbox|orders|library|profile|settings)",
    ),
  );
}
export async function enterCode(
  tab: Page,
  email: string,
  request: APIRequestContext,
  messageIndex = 0,
) {
  let otp = "";
  await expect
    .poll(
      async () => {
        const mail = await request.get(
          control + "/mail?to=" + encodeURIComponent(email),
          { headers },
        );
        otp =
          (await mail.json())
            .filter(
              (m: { subject: string }) => !m.subject.startsWith("Welle · "),
            )
            [messageIndex]?.text.match(/\b\d{6}\b/)?.[0] ?? "";
        return otp.length;
      },
      { timeout: 15000 },
    )
    .toBe(6);
  await tab.locator('input[autocomplete="one-time-code"]').fill(otp);
  await tab
    .getByRole("button", { name: "Kód ellenőrzése", exact: true })
    .click();
}

export async function readAccount(page: Page, path: string) {
  const response = await page.request.get(courses + "/api/" + path);
  expect(response.ok()).toBe(true);
  return response.json();
}
