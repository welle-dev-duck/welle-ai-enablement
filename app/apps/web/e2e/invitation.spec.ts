import { test, expect } from "@playwright/test";
import {
  courses,
  control,
  login,
  headers,
  auth,
  enterCode,
  readAccount,
} from "./course-login";
test("owner invites an administrator who joins explicitly without spending seats", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(80000);
  page.setDefaultTimeout(11000);
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  const guest = await browser.newPage();
  guest.setDefaultTimeout(11000);
  try {
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.140" });
    await guest.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.141" });
    await page.goto(courses + "/courses/llm-fundamentals");
    await page.getByRole("checkbox").check();
    await page.getByRole("link", { name: "Belépés a vásárláshoz" }).click();
    await login(page, fixture.owner.email, request);
    await page.getByRole("button", { name: "Vásárlás szimulálása" }).click();
    await expect(page.getByText("5 szabad hely")).toBeVisible();
    const email = fixture.outsider.email;
    await page.getByLabel("Meghívott e-mail-címe").fill(email);
    await page.getByLabel("Szerepkör a csapatban").selectOption("admin");
    await page.getByRole("button", { name: "Meghívó küldése" }).click();
    await expect(page.getByText(/Elküldtük a meghívót/)).toBeVisible();
    let link = "";
    await expect
      .poll(async () => {
        const messages = await (
          await request.get(control + "/mail?to=" + encodeURIComponent(email), {
            headers,
          })
        ).json();
        link = messages[0]?.text.split(" ").at(-1) ?? "";
        return link;
      })
      .toContain(auth + "/auth/invitation/");
    await guest.goto(link);
    await guest.getByText("Belépés a meghívóhoz", { exact: true }).click();
    await guest.locator("#email").fill(email);
    await guest
      .getByRole("button", { name: "Folytatás e-mail-címmel" })
      .click();
    await enterCode(guest, email, request, 1);
    await expect(guest.getByText(/Test Workshop/)).toBeVisible();
    await guest.goto(courses + "/inbox");
    const notice = guest.getByRole("link", { name: "Csapatmeghívó" });
    await expect(notice).toHaveAttribute("href", link);
    const messages: { text: string }[] = await (
      await request.get(control + "/mail?to=" + encodeURIComponent(email), {
        headers,
      })
    ).json();
    expect(messages.filter((m) => m.text.includes(link))).toHaveLength(1);
    await notice.click();
    await guest.getByRole("button", { name: "Meghívó elfogadása" }).click();
    await expect(guest).toHaveURL(courses + "/team");
    await expect(guest.locator(".teams select").first()).toHaveValue(
      fixture.organizationId,
    );
    await expect(guest.getByText("5 szabad hely")).toBeVisible();
    await expect(
      guest.getByLabel("Szerepkör a csapatban").locator("option"),
    ).toHaveCount(1);
    expect(await readAccount(guest, "courses/library")).toEqual([]);
    expect(await readAccount(guest, "auth/organization/list")).toHaveLength(2);
  } finally {
    await guest.close();
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});

test("switching to the invited account allows a decline without joining", async ({
  page,
  request,
}) => {
  const fixture = await (
    await request.post(control + "/fixtures", { headers })
  ).json();
  try {
    await page.setExtraHTTPHeaders({ "X-Forwarded-For": "198.19.190.217" });
    await page.goto(courses + "/library");
    await login(page, fixture.owner.email, request);
    const email = fixture.newcomer.email;
    const invitation = await page.request.post(
      courses + "/api/auth/organization/invite-member",
      {
        headers: { Origin: courses },
        data: { organizationId: fixture.organizationId, email, role: "member" },
      },
    );
    expect(invitation.ok()).toBe(true);
    const link = auth + "/auth/invitation/" + (await invitation.json()).id;
    await page.goto(link);
    await page.getByRole("button", { name: "Belépés másik fiókkal" }).click();
    await page.locator("#email").fill(email);
    await page.getByRole("button", { name: "Folytatás e-mail-címmel" }).click();
    await enterCode(page, email, request, 1);
    await expect(page).toHaveURL(link);
    await page.getByRole("button", { name: "Meghívó elutasítása" }).click();
    await expect(page).toHaveURL(courses + "/library");
    expect(await readAccount(page, "auth/organization/list")).toEqual([]);
  } finally {
    await request.delete(control + "/fixtures/" + fixture.id, { headers });
  }
});
