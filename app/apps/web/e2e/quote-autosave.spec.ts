import { expect, test } from "@playwright/test";

test("a draft opens in the position editor and can be prepared and published", async ({
  browser,
  page,
  request,
}, testInfo) => {
  const control = "http://127.0.0.1:4300/__e2e";
  const controlHeaders = {
    authorization: `Bearer ${process.env.E2E_CONTROL_TOKEN}`,
  };
  const headers = { origin: "http://127.0.0.1:4301" };
  const created = await request.post(`${control}/fixtures`, {
    headers: controlHeaders,
  });
  expect(created.ok()).toBeTruthy();
  const fixture = await created.json();
  try {
    const email = fixture.owner.email;
    const sent = await page.request.post(
      "/api/auth/email-otp/send-verification-otp",
      {
        headers,
        data: { email, type: "sign-in" },
      },
    );
    expect(sent.ok()).toBeTruthy();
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
    expect(
      (
        await page.request.post("/api/auth/sign-in/email-otp", {
          headers,
          data: { email, otp },
        })
      ).ok(),
    ).toBeTruthy();

    await page.goto("/app/quotes");
    const initialPath = page.url();
    await page
      .getByRole("button", { name: "Új kalkuláció", exact: true })
      .first()
      .click();
    const sheet = page.getByRole("dialog", { name: "Új kalkuláció" });
    await expect(sheet).toBeVisible();
    expect(page.url()).toBe(initialPath);
    await sheet.getByRole("textbox", { name: "Cím" }).fill("Flooring");
    const createdCalculation = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/quotes" &&
        response.request().method() === "POST",
    );
    await sheet.getByRole("button", { name: "Kalkuláció létrehozása" }).click();
    const initial = await createdCalculation;
    expect(initial.status()).toBe(201);
    const { id, version } = await initial.json();
    await expect(page).toHaveURL(new RegExp(`/app/quotes/${id}/edit$`));
    await expect(sheet).toBeHidden();
    const path = `/api/quotes/${id}`;
    const line = await page.request.post(`${path}/lines`, {
      headers,
      data: { version },
    });
    expect(line.status()).toBe(201);
    const waitForEdit = (endpoint = path) =>
      page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === endpoint &&
          response.request().method() === "PATCH",
        { timeout: 10000 },
      );

    const savePosition = async (
      value: string,
      expectedVersion: number,
      pricing?: { quantity: string; unitPrice: string },
    ) => {
      await page
        .getByRole("button", { name: "Tétel szerkesztése", exact: true })
        .click();
      await page
        .getByRole("textbox", { name: "Szolgáltatás", exact: true })
        .fill(value);
      if (pricing) {
        await page
          .getByRole("spinbutton", { name: "Mennyiség", exact: true })
          .fill(pricing.quantity);
        await page
          .getByRole("spinbutton", { name: "Egységár", exact: true })
          .fill(pricing.unitPrice);
      }
      await page.getByRole("button", { name: "Tétel alkalmazása" }).click();
      const edit = waitForEdit();
      await page
        .getByRole("button", { name: "Mentés piszkozatként", exact: true })
        .click();
      const edited = await edit;
      expect(edited.status()).toBe(200);
      expect(edited.request().postDataJSON().version).toBe(expectedVersion);
      await expect(
        page.getByRole("status").filter({ hasText: /^Mentve$/ }),
      ).toBeVisible();
      return (await edited.json()).version as number;
    };
    await page.goto(`/app/quotes/${id}/edit`);
    const firstEditVersion = await savePosition(
      "Install oak flooring",
      (await line.json()).version,
    );
    const currentVersion = await savePosition(
      "Install finished oak flooring",
      firstEditVersion,
    );
    await page.reload();
    await expect(
      page.getByRole("button", {
        name: "Install finished oak flooring",
        exact: true,
      }),
    ).toBeVisible();

    const addressed = await page.request.patch(path, {
      headers,
      data: {
        version: currentVersion,
        recipient: {
          name: "Site office",
          email: "",
          phone: "",
          address: "Site Street 10, Berlin",
          vatId: "",
        },
        lines: [
          {
            ...(await (await page.request.get(path, { headers })).json())
              .lines[0],
            quantity: 24,
            unit: "m²",
            unitPrice: 55,
          },
        ],
      },
    });
    expect(addressed.status()).toBe(200);
    const prepared = await page.request.post(`${path}/prepare`, {
      headers,
      data: {
        version: (await addressed.json()).version,
        newProjectName: "Oak flooring project",
      },
    });
    expect(prepared.status()).toBe(201);
    await page.goto("/app/quotes");
    await page.getByRole("link", { name: "Flooring", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/app/quotes/${id}/edit$`));
    await expect(
      page.getByRole("button", { name: "Tétel szerkesztése", exact: true }),
    ).toBeEnabled();
    const linkedVersion = await savePosition(
      "Install the revised oak boards",
      (await prepared.json()).version,
      { quantity: "28", unitPrice: "57" },
    );
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Install the revised oak boards" }),
    ).toBeVisible();
    expect(
      (await (await page.request.get(path, { headers })).json()).lines[0],
    ).toMatchObject({
      quantity: 28,
      unitPrice: 57,
    });
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      await page.screenshot({
        path: testInfo.outputPath(`quote-editor-${width}.png`),
        fullPage: true,
      });
    }
    await page
      .getByRole("link", { name: "Ajánlat előkészítése", exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`/app/quotes/${id}/prepare$`));
    await expect(
      page
        .getByRole("navigation", { name: "Ajánlat lépései" })
        .getByRole("link", { name: "Vissza" }),
    ).toHaveAttribute("href", `/app/quotes/${id}/edit`);
    const title = page.getByRole("textbox", {
      name: "Ajánlat címe",
      exact: true,
    });
    const saveOffer = async (value: string, expectedVersion: number) => {
      await title.fill(value);
      const edit = waitForEdit();
      const association = waitForEdit(`${path}/prepare`);
      await page
        .getByRole("button", { name: "Ajánlat mentése", exact: true })
        .click();
      const [edited, associated] = await Promise.all([edit, association]);
      expect(edited.status()).toBe(200);
      expect(edited.request().postDataJSON().version).toBe(expectedVersion);
      expect(associated.status()).toBe(200);
      expect(associated.request().postDataJSON().version).toBe(
        (await edited.json()).version,
      );
      await expect(
        page.getByRole("button", { name: "Ajánlat mentése", exact: true }),
      ).toBeEnabled();
      return (await associated.json()).version as number;
    };
    const preparedVersion = await saveOffer(
      "Oak flooring offer",
      linkedVersion,
    );
    await saveOffer("Oak flooring offer revised", preparedVersion);
    await page.reload();
    await expect(title).toHaveValue("Oak flooring offer revised");
    await page.screenshot({
      path: testInfo.outputPath("offer-preparation.png"),
      fullPage: true,
    });
    const profilePath = "/api/organizations/profile";
    const profile = await (
      await page.request.get(profilePath, { headers })
    ).json();
    expect(
      (
        await page.request.patch(profilePath, {
          headers,
          data: {
            version: profile.version ?? 1,
            name: "Oak Flooring Ltd",
            country: "DE",
            address: "Work Street 2",
            postalCode: "10115",
            city: "Berlin",
          },
        })
      ).status(),
    ).toBe(200);
    const branding = await page.context().newPage();
    try {
      await branding.goto("/app/branding");
      const layouts = branding.getByRole("group", {
        name: "Dokumentumelrendezés",
      });
      await expect(layouts.getByRole("radio")).toHaveCount(4);
      await layouts.getByText("Stúdió", { exact: true }).click();
      await expect(
        layouts.getByRole("radio", { name: "Stúdió" }),
      ).toBeChecked();
      const savedBrand = branding.waitForResponse(
        (response) =>
          response.url().endsWith("/api/brandings") &&
          response.request().method() === "PATCH",
      );
      await branding.getByRole("button", { name: "Arculat mentése" }).click();
      expect((await savedBrand).status()).toBe(200);
      await branding.reload();
      await expect(
        layouts.getByRole("radio", { name: "Stúdió" }),
      ).toBeChecked();
      await expect(branding.getByTitle("Ajánlat előnézete")).toHaveAttribute(
        "src",
        /^blob:/,
      );
      await expect(
        branding.getByRole("link", { name: "PDF megnyitása" }),
      ).toHaveAttribute("href", /^blob:/);
      await branding.screenshot({
        path: testInfo.outputPath("branding-layout-picker.png"),
      });
    } finally {
      await branding.close();
    }
    await page
      .getByRole("button", { name: "Ajánlat közzététele", exact: true })
      .click();
    const offerLink = page.getByRole("link", { name: "Ajánlat megnyitása" });
    await expect(offerLink).toBeVisible();
    const url = await offerLink.getAttribute("href");
    expect(url).toBeTruthy();
    const recipient = await browser.newContext({ locale: "en-GB" });
    try {
      await recipient.addCookies([
        {
          name: "welle-locale",
          value: "en",
          url: "http://127.0.0.1:4301",
        },
      ]);
      const offer = await recipient.newPage();
      await offer.goto(url!);
      await expect(
        offer.getByRole("heading", { name: "Oak flooring offer revised" }),
      ).toBeVisible();
      await expect(offer.locator(".offer-document")).toHaveAttribute(
        "data-layout",
        "studio",
      );
      const actions = offer.getByRole("group", { name: "Ajánlatműveletek" });
      await expect(
        actions.getByRole("button", { name: "PDF letöltése" }),
      ).toBeVisible();
      await offer.setViewportSize({ width: 390, height: 844 });
      expect(
        await offer.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(390);
      const actionRows = await actions
        .getByRole("button")
        .evaluateAll((buttons) =>
          buttons.map((button) =>
            Math.round(button.getBoundingClientRect().top),
          ),
        );
      expect(new Set(actionRows).size).toBe(1);
      await actions
        .getByRole("button", { name: "Ajánlat elutasítása", exact: true })
        .click();
      const decline = offer.getByRole("dialog", {
        name: "Ajánlat elutasítása",
      });
      await decline
        .getByRole("textbox", { name: "Teljes neved" })
        .fill("Site contact");
      await decline
        .locator("textarea")
        .fill("Budget changes.\nPlease get in touch next month.");
      await offer.screenshot({
        path: testInfo.outputPath("decline-dialog-mobile.png"),
      });
      await decline.getByRole("button", { name: "Mégse", exact: true }).click();
      await expect(decline).toBeHidden();
      await offer.setViewportSize({ width: 1100, height: 850 });
      await actions
        .getByRole("button", { name: "Ajánlat elfogadása", exact: true })
        .click();
      const accept = offer.getByRole("dialog", { name: "Ajánlat elfogadása" });
      await expect(
        accept.getByRole("textbox", { name: "Teljes neved" }),
      ).toHaveValue("");
      await accept
        .getByRole("textbox", { name: "Teljes neved" })
        .fill("Site contact");
      await accept
        .locator("textarea")
        .fill("Approved for the current scope.\nStart next week.");
      await offer.screenshot({
        path: testInfo.outputPath("accept-dialog-desktop.png"),
      });
      await accept
        .getByRole("button", { name: "Elfogadás megerősítése", exact: true })
        .click();
      await expect(offer.getByRole("status")).toContainText("Elfogadva");
      await expect(offer.getByRole("status")).toContainText("Start next week.");
      await offer.reload();
      await expect(offer.getByRole("status")).toContainText("Start next week.");
      await page
        .getByRole("button", { name: "Hivatkozás visszavonása" })
        .click();
      await expect(offerLink).toBeHidden();
      await offer.reload();
      await expect(
        offer.getByText("Az ajánlat hivatkozása nem érhető el.", {
          exact: false,
        }),
      ).toBeVisible();
    } finally {
      await recipient.close();
    }
  } finally {
    expect(
      (
        await request.delete(`${control}/fixtures/${fixture.id}`, {
          headers: controlHeaders,
        })
      ).status(),
    ).toBe(204);
  }
});
