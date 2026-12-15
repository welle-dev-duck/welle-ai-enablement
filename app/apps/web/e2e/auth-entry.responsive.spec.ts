import { test, expect } from "@playwright/test";
import { auth, control, headers, enterCode } from "./course-login";

test.use({ colorScheme: "dark" });

test("sign in uses the Welle frame and preserves invitation context through legal pages", async ({
  page,
}) => {
  const url = auth + "/auth/sign-in?invitation=demo";
  const logo = page.locator("header .brand img");
  async function logoBounds() {
    await logo.evaluate((image: HTMLImageElement) => image.decode());
    return logo.boundingBox();
  }
  await page.goto("http://localhost:4301/");
  const landing = await logoBounds();
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Belépés");
  await expect(page.locator("header .brand")).toHaveAttribute(
    "href",
    "http://localhost:4301/",
  );
  expect(await logoBounds()).toEqual(landing);
  await expect(page.locator(".entry-shell")).toHaveCSS(
    "background-color",
    "rgb(244, 246, 250)",
  );
  for (const name of [
    "felhasználási feltételeket",
    "adatkezelési tájékoztatót",
  ]) {
    await page.getByRole("link", { name }).click();
    await expect(page.locator("article h1")).toBeVisible();
    await page.getByRole("link", { name: "Vissza a belépéshez" }).click();
    await expect(page).toHaveURL(url);
  }
  await page.locator("#email").fill("rossz");
  await page.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
  await expect(page.locator("#email")).toHaveAccessibleDescription(/Érvényes/);
  await page.goto(auth + "/auth/sign-in?reauth=1");
  await expect(page.locator("h1")).toHaveText("Lépj be újra");
  await page.goto(auth + "/auth/invitation/bad.id");
  await expect(page.locator("h1")).toHaveText("A link nem működik");
});

test("code retries stay inline and a failed course transfer keeps its destination", async ({
  page,
  request,
}, info) => {
  const f = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    await page.setExtraHTTPHeaders({
      "X-Forwarded-For":
        info.project.name === "chromium" ? "198.19.190.211" : "198.19.190.212",
    });
    await page.goto(auth + "/auth/sign-in?course=%2Flibrary");
    await page.locator("#email").fill(f.newcomer.email);
    await page.route(
      "**/api/auth/email-otp/send-verification-otp",
      (route) => route.fulfill({ status: 503, json: {} }),
      { times: 1 },
    );
    await page.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
    await expect(page.locator("#email")).toHaveAccessibleDescription(
      /nem sikerült elküldeni/,
    );
    await page.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
    const otp = page.locator('input[autocomplete="one-time-code"]');
    await expect(otp).toBeFocused();
    const help = page.getByRole("button", {
      name: "Segítség a kód beírásához",
    });
    const hint = page.getByRole("dialog", {
      name: "Segítség a kód beírásához",
    });
    const verify = page.getByRole("button", { name: "Kód ellenőrzése" });
    const initial = await verify.boundingBox();
    await help.click();
    await expect(hint).toBeVisible();
    await expect(hint).toHaveText("Írd be mind a hat számjegyet.");
    await page.keyboard.press("Escape");
    await expect(hint).toBeHidden();
    await expect(
      page.getByRole("button", { name: /Újraküldés/ }),
    ).toBeDisabled();
    await otp.fill("12");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await verify.click();
    await expect(otp).toHaveAccessibleDescription(/hat számjegyet/);
    await expect(otp).toHaveAttribute("aria-invalid", "true");
    await expect(hint).toBeHidden();
    expect(await verify.boundingBox()).toEqual(initial);
    await page.route(
      "**/api/auth/sign-in/email-otp",
      (route) => route.fulfill({ status: 400, json: { code: "INVALID_OTP" } }),
      { times: 1 },
    );
    await otp.fill("123456");
    await page.getByRole("button", { name: "Kód ellenőrzése" }).click();
    await expect(otp).toHaveAccessibleDescription(/hibás vagy lejárt/);
    await page.getByRole("button", { name: /Másik e-mail/ }).click();
    await expect(page.locator("#email")).toBeFocused();
    await page.route("**/api/auth/one-time-token/generate", (route) =>
      route.fulfill({ status: 503, json: {} }),
    );
    await page.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
    await enterCode(page, f.newcomer.email, request);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Nem sikerült továbblépni",
    );
    await page.getByRole("link", { name: "Újbóli belépés" }).click();
    await expect(page).toHaveURL(
      auth + "/auth/sign-in?reauth=1&course=%2Flibrary",
    );
  } finally {
    await request.delete(control + "/fixtures/" + f.id, { headers });
  }
});
