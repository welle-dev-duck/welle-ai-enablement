import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { enterCode } from "./course-login";
export const admin = "http://admin.localhost:4301/admin";
export async function staffLogin(
  page: Page,
  request: APIRequestContext,
  email: string,
  n: number,
  index = 0,
) {
  page.setDefaultTimeout(11000);
  await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190." + n });
  await page.goto(admin);
  await page.locator("#email").fill(email);
  await page.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
  await enterCode(page, email, request, index);
  await expect(page).toHaveURL(admin);
}
export async function lookup(page: Page, email: string) {
  await page.getByLabel("A keresett fiók e-mail-címe").fill(email);
  await page.getByRole("button", { name: "Fiók keresése" }).click();
  await expect(page.getByRole("heading", { name: email })).toBeVisible();
}
