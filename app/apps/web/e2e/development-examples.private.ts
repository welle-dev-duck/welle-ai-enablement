import { expect, test } from "@playwright/test";

test("learner deployment keeps organization settings without example navigation or direct pages", async ({
  page,
  request,
}) => {
  const control = "http://127.0.0.1:4300/__e2e";
  const controlHeaders = {
    authorization: `Bearer ${process.env.E2E_CONTROL_TOKEN}`,
  };
  const headers = {
    origin: "http://127.0.0.1:4301",
    "X-Forwarded-For": "198.19.190.94",
  };
  const seeded = await request.post(`${control}/fixtures`, {
    headers: controlHeaders,
  });
  expect(seeded.ok()).toBe(true);
  const fixture = await seeded.json();
  try {
    const email = fixture.owner.email;
    const sent = await page.request.post(
      "/api/auth/email-otp/send-verification-otp",
      {
        headers,
        data: { email, type: "sign-in" },
      },
    );
    expect(sent.ok()).toBe(true);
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
    await page.goto("/app");
    await expect(page).toHaveURL(/\/app\/team$/);
    await expect(page.locator("nav").first()).toBeVisible();
    await expect(
      page.locator(
        'a[href^="/app/quotes"],a[href^="/app/customers"],a[href^="/app/projects"]',
      ),
    ).toHaveCount(0);
    for (const url of [
      "/app/projects",
      "/app/customers",
      "/app/quotes/new",
      "/app/project-detail",
      "/app/customer-detail",
      "/q/" + fixture.id,
    ]) {
      expect((await page.goto(url))?.status()).toBe(404);
    }
    expect((await page.request.get("/api/quotes")).status()).toBe(404);
  } finally {
    const clean = await request.delete(`${control}/fixtures/${fixture.id}`, {
      headers: controlHeaders,
    });
    expect(clean.status()).toBe(204);
  }
});
