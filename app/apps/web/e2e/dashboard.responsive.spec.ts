import { expect, type Page } from "@playwright/test";

import { control, headers as controlHeaders } from "./course-login";
import { test as base } from "./with-fixture";

const test = base.extend<{
  workspace: { page: Page; headers: Record<string, string> };
}>({
  workspace: async ({ page, request, fixture }, provide, info) => {
    const headers = {
      origin: "http://127.0.0.1:4301",
      "X-Forwarded-For": "198.19.189." + (info.workerIndex + 1),
    };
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

    await page.setExtraHTTPHeaders({
      "X-Forwarded-For": headers["X-Forwarded-For"],
    });
    await provide({ page, headers });
  },
});

test("the dashboard lists the active workspace and opens its draft editor", async ({
  workspace,
}, testInfo) => {
  const { page, headers } = workspace;
  const saved = await page.request.post("/api/quotes", {
    headers,
    data: { title: "Repair the garden wall" },
  });
  expect(saved.status()).toBe(201);
  const { id } = await saved.json();
  const anotherDraft = await page.request.post("/api/quotes", {
    headers,
    data: { title: "Paint the upstairs landing" },
  });
  expect(anotherDraft.status()).toBe(201);
  const draftToPrepare = await page.request.post("/api/quotes", {
    headers,
    data: { title: "Replace workshop doors" },
  });
  expect(draftToPrepare.status()).toBe(201);
  const { id: preparedId, version } = await draftToPrepare.json();
  const prepared = await page.request.patch(
    `/api/quotes/${preparedId}/prepare`,
    {
      headers,
      data: {
        version,
        newProjectName: "Workshop renovation",
        newCustomer: { name: "Wood & Stone" },
      },
    },
  );
  expect(prepared.status()).toBe(200);
  await page.goto("/app");
  await expect(page).toHaveTitle("Welle");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "Áttekintés" })).toBeVisible();
  await expect(
    main.getByRole("link", { name: /Aktív projektek/ }),
  ).toContainText("1");
  await expect(
    main.getByRole("link", { name: /Aktív ügyfelek/ }),
  ).toContainText("1");
  await expect(
    main.getByRole("link", { name: /Aktív ajánlatok/ }),
  ).toContainText("3");
  const activity = main.getByRole("region", { name: "Ajánlatok alakulása" });
  await expect(
    activity.getByText("Az időszakban 3 ajánlat készült"),
  ).toBeVisible();
  await activity.getByRole("button", { name: "3 hónap" }).click();
  await expect(
    activity.getByRole("button", { name: "3 hónap" }),
  ).toHaveAttribute("aria-pressed", "true");
  await activity.getByRole("button", { name: "6 hónap" }).click();
  await expect(
    main
      .getByRole("region", { name: "Ajánlatok szakaszai" })
      .getByRole("link", { name: "Piszkozat 2" }),
  ).toHaveAttribute("href", "/app/quotes?stage=draft");
  const offers = main.getByRole("table", { name: "Legutóbbi ajánlatok" });
  await expect(offers.getByRole("row")).toHaveCount(4);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
  const canvas = main.locator(".workspace-canvas");
  expect(
    await canvas.evaluate(
      (element) => element.scrollWidth - element.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
  const viewport = page.viewportSize();
  if (viewport) {
    const extraHeight = await canvas.evaluate(
      (element) => element.scrollHeight - element.clientHeight,
    );
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height + extraHeight,
    });
  }
  await page.screenshot({
    path: testInfo.outputPath("dashboard.png"),
    fullPage: true,
  });
  await test.step("follow the customer to its project and prepared quote", async () => {
    await main.getByRole("link", { name: /Aktív ügyfelek/ }).click();
    await main.getByRole("searchbox").fill("Wood");
    await main.getByRole("link", { name: /^Wood & Stone ·/ }).click();
    await expect(
      main.getByRole("heading", { name: "Wood & Stone" }),
    ).toBeVisible();
    await main
      .getByRole("table")
      .filter({
        has: page.getByRole("columnheader", { name: "Név", exact: true }),
      })
      .getByRole("link", { name: "Workshop renovation", exact: true })
      .click();
    await expect(
      main.getByRole("heading", { name: "Workshop renovation" }),
    ).toBeVisible();
    await expect(
      main.getByRole("link", { name: /^Wood & Stone ·/ }),
    ).toBeVisible();
    await expect(
      main.getByRole("link", { name: "Replace workshop doors" }),
    ).toHaveAttribute("href", `/app/quotes/${preparedId}/edit`);
    await expect(
      main.getByRole("link", { name: /Repair the garden wall/ }),
    ).toHaveCount(0);
    await page.goto("/app");
  });
  await offers.getByRole("link", { name: /Repair the garden wall/ }).click();
  await expect(page).toHaveURL(new RegExp(`/app/quotes/${id}/edit$`));
  await expect(
    main.getByRole("button", { name: /Tétel hozzáadása/ }),
  ).toBeVisible();
});

test("appearance changes can be discarded or saved across reloads", async ({
  workspace,
}) => {
  const { page } = workspace;
  await page.goto("/app/settings/preferences");

  const theme = page.getByRole("combobox", { name: "Téma" });
  await expect(theme).toContainText("Rendszer");
  await theme.click();
  await page.getByRole("option", { name: "Sötét" }).click();
  await page.getByRole("button", { name: "Elvetés", exact: true }).click();
  await expect(theme).toContainText("Rendszer");
  await theme.click();
  await page.getByRole("option", { name: "Sötét" }).click();
  await page.getByRole("button", { name: "Mentés", exact: true }).click();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.reload();
  await expect(theme).toContainText("Sötét");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
});
