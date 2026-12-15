import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
test("original Engineering workshop starts and opens the final lesson without network access", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  const address = pathToFileURL(resolve("../../../kurzus/index.html")).href;
  await page.goto(address);
  await expect(
    page.getByText("6 fejezet · 61 lecke", { exact: true }),
  ).toBeVisible();
  await page.goto(address + "#lesson/61");
  await expect(
    page.getByRole("heading", { name: /További gyakorlatok/ }).first(),
  ).toBeVisible();
});
