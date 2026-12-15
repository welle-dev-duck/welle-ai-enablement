import { expect, type Page } from "@playwright/test";
export async function confirmAction(page: Page, accept = true) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const text = await dialog.innerText();
  await dialog
    .getByRole("button", {
      name: accept ? "Megerősítés" : "Mégse",
      exact: true,
    })
    .click();
  return text;
}
