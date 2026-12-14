import { expect, test } from "@playwright/test";

test("General and Business save against the same organization profile version", async ({
  page,
  request,
}) => {
  const control = "http://127.0.0.1:4300/__e2e";
  const controlHeaders = {
    authorization: `Bearer ${process.env.E2E_CONTROL_TOKEN}`,
  };
  const headers = {
    origin: "http://127.0.0.1:4301",
    "X-Forwarded-For": "198.19.190.2",
  };
  const seed = await request.post(`${control}/fixtures`, {
    headers: controlHeaders,
  });
  expect(seed.ok()).toBe(true);
  const fixture = await seed.json();
  try {
    const email = fixture.owner.email;
    const delivery = await page.request.post(
      "/api/auth/email-otp/send-verification-otp",
      {
        headers,
        data: { email, type: "sign-in" },
      },
    );
    expect(delivery.ok()).toBe(true);
    let otp = "";
    await expect
      .poll(async () => {
        const mail = await request.get(
          `${control}/mail?to=${encodeURIComponent(email)}`,
          { headers: controlHeaders },
        );
        otp = (await mail.json()).at(-1)?.text.match(/\b\d{6}\b/)?.[0] ?? "";
        return otp.length;
      })
      .toBe(6);
    const login = await page.request.post("/api/auth/sign-in/email-otp", {
      headers,
      data: { email, otp },
    });
    expect(login.ok()).toBe(true);
    const path = "/api/organizations/profile";
    const patch = () =>
      page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === path &&
          response.request().method() === "PATCH",
      );
    const initial = await (await page.request.get(path)).json();

    await page.goto("/app/organization/general");
    const vat = page.locator("#organization-settings-vat");
    const generalForm = page.locator("form").filter({ has: vat });
    await vat.fill("20.5");
    const first = patch();
    await generalForm.locator("button[type=submit]").click();
    const saved = await first;
    expect(saved.status()).toBe(200);
    expect(saved.request().postDataJSON()).toMatchObject({
      profileId: initial.id,
      version: initial.version,
    });
    const general = await saved.json();
    expect(general).toMatchObject({
      version: initial.version + 1,
      defaultVatRate: 20.5,
      configuredVatRate: 20.5,
    });

    await page.goto("/app/business");
    const city = page.locator('input[name="city"]');
    await city.fill("Hamburg");
    const second = patch();
    await page
      .locator("form")
      .filter({ has: city })
      .locator("button[type=submit]")
      .click();
    const business = await second;
    expect(business.status()).toBe(200);
    expect(business.request().postDataJSON()).toMatchObject({
      profileId: initial.id,
      version: general.version,
    });
    expect(await business.json()).toMatchObject({
      version: general.version + 1,
      city: "Hamburg",
      configuredVatRate: 20.5,
    });
  } finally {
    const cleanup = await request.delete(`${control}/fixtures/${fixture.id}`, {
      headers: controlHeaders,
    });
    expect(cleanup.status()).toBe(204);
  }
});
