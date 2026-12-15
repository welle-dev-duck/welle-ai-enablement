import { test, expect, type Page } from "@playwright/test";
import {
  readAccount,
  courses,
  control,
  auth,
  headers,
  login,
} from "./course-login";
import { AuthProvider } from "../src/features/auth/shared/auth-flow.types";

const providers = {
  [AuthProvider.GOOGLE]: {
    origin: "https://accounts.google.com",
    name: /Google-fiókkal/,
  },
  [AuthProvider.APPLE]: {
    origin: "https://appleid.apple.com",
    name: /Apple-fiókkal/,
  },
};

async function authorize(
  page: Page,
  provider: AuthProvider,
  code: string | null,
) {
  const { origin, name } = providers[provider];
  const callback = auth + "/api/auth/callback/" + provider;
  let requested = "";
  await page.route(
    origin + "/**",
    async (route) => {
      const url = new URL(route.request().url());
      requested = url.searchParams.get("redirect_uri") ?? "";
      if (requested !== callback) return route.abort();
      const next = new URL(callback);
      next.searchParams.set("state", url.searchParams.get("state") ?? "");
      if (code === null) next.searchParams.set("error", "access_denied");
      else next.searchParams.set("code", code);
      if (url.searchParams.get("response_mode") === "form_post") {
        return route.fulfill({
          // The local callback is HTTP. Keep the provider origin on the form POST.
          headers: { "Referrer-Policy": "origin" },
          contentType: "text/html",
          body: `<form action="${callback}" method="post"></form><script>
          const form = document.forms[0];
          for (const [name,value] of new URLSearchParams("${next.searchParams}")) {
            form.append(Object.assign(document.createElement("input"), {name,value,type:"hidden"}));
          }
          form.submit();
        </script>`,
        });
      }
      await route.fulfill({ status: 302, headers: { location: next.href } });
    },
    { times: 1 },
  );
  await page.getByRole("button", { name }).click();
  await expect.poll(() => requested).toBe(callback);
}

test("Google returns to checkout and Apple returns to review without spending a seat", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const seed = await request.post(control + "/fixtures?social=1", { headers });
  const fixture = await seed.json();
  const learner = await browser.newPage();
  try {
    page.setDefaultTimeout(12000);
    learner.setDefaultTimeout(12000);
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.34" });
    await learner.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.35" });
    const navigations: string[] = [];
    for (const tab of [page, learner])
      tab.on("framenavigated", (f) => navigations.push(f.url()));
    const course = courses + "/courses/llm-fundamentals";
    await page.goto(course);
    await page.getByRole("checkbox").check();
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await authorize(page, AuthProvider.GOOGLE, null);
    await expect(
      page.getByText(
        "A belépés megszakadt. Próbáld újra, vagy folytasd e-mail-címmel.",
      ),
    ).toBeVisible();
    await authorize(page, AuthProvider.GOOGLE, fixture.google);
    await expect(page).toHaveURL(course + "?seats=5");
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    const link = await page.getByLabel("Aktiválási hivatkozás").inputValue();
    await learner.goto(link);
    await authorize(learner, AuthProvider.APPLE, null);
    await expect(
      learner.getByText(
        "A belépés megszakadt. Próbáld újra, vagy folytasd e-mail-címmel.",
      ),
    ).toBeVisible();
    await authorize(learner, AuthProvider.APPLE, fixture.apple);
    await expect(learner).toHaveURL(link);
    await expect(
      learner.getByRole("button", { name: "Kurzus aktiválása" }),
    ).toBeVisible();
    await expect(
      learner.getByRole("main").getByText(fixture.newcomer.email),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByText("5 szabad hely")).toBeVisible();
    await learner.goto(
      auth +
        "/auth/course-return?to=" +
        encodeURIComponent("https://example.invalid/"),
    );
    await expect(learner).toHaveURL(courses + "/courses");
    for (const url of navigations)
      expect(url).not.toMatch(
        /[?&#](?:token|session|session_token|access_token)=/i,
      );
  } finally {
    await learner.close();
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});

test("returning Google buyer keeps their license and an invited learner can sign in with Apple", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  const seed = await request.post(control + "/fixtures?social=1", { headers });
  const fixture = await seed.json();
  const guest = await browser.newPage();
  try {
    guest.setDefaultTimeout(12000);
    page.setDefaultTimeout(12000);
    await guest.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.33" });
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.32" });
    await page.goto(courses + "/courses/llm-fundamentals");
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.locator("h1")).toHaveText("Mit lát a nyelvi modell?");
    const licenses = await readAccount(page, "courses/library");
    const orders = await readAccount(page, "courses/orders");
    expect(licenses).toHaveLength(1);
    expect(orders).toHaveLength(1);
    await page.goto(courses + "/library");
    await page.locator("summary", { hasText: "Fiókom" }).click();
    await page.getByRole("button", { name: "Kilépés" }).click();
    await expect(
      page.getByRole("link", { name: "Belépés", exact: true }),
    ).toBeVisible();
    await page.goto(courses + "/library");
    await authorize(page, AuthProvider.GOOGLE, fixture.google);
    await expect(page).toHaveURL(courses + "/library");
    expect(
      (await readAccount(page, "auth/get-session?disableCookieCache=true")).user
        .id,
    ).toBe(fixture.owner.id);
    expect(await readAccount(page, "courses/library")).toEqual(licenses);
    expect(await readAccount(page, "courses/orders")).toEqual(orders);
    const invitation = await page.request.post(
      courses + "/api/auth/organization/invite-member",
      {
        headers: { Origin: courses },
        data: {
          organizationId: fixture.organizationId,
          email: fixture.newcomer.email,
          role: "member",
        },
      },
    );
    expect(invitation.ok()).toBe(true);
    const link = auth + "/auth/invitation/" + (await invitation.json()).id;
    await expect
      .poll(async () => {
        const mail = await request.get(
          control + "/mail?to=" + encodeURIComponent(fixture.newcomer.email),
          { headers },
        );
        return (await mail.json()).at(-1)?.text;
      })
      .toContain(link);
    await guest.goto(link);
    await guest.getByText("Belépés a meghívóhoz", { exact: true }).click();
    await authorize(guest, AuthProvider.APPLE, fixture.apple);
    await expect(guest).toHaveURL(link);
    await expect(
      guest.getByRole("button", { name: "Meghívó elfogadása" }),
    ).toBeVisible();
  } finally {
    await guest.close();
    expect(
      (
        await request.delete(control + "/fixtures/" + fixture.id, { headers })
      ).status(),
    ).toBe(204);
  }
});
