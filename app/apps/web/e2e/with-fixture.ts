import { expect, test as base } from "@playwright/test";
import { control, headers } from "./course-login";

export const test = base.extend<{
  fixture: {
    owner: { email: string };
    member: { email: string };
    customerEmail: string;
  };
}>({
  fixture: async ({ request }, provide) => {
    const seed = await request.post(control + "/fixtures", { headers });
    expect(seed.ok()).toBe(true);
    const fixture = await seed.json();
    try {
      await provide(fixture);
    } finally {
      const cleanup = await request.delete(
        control + "/fixtures/" + fixture.id,
        { headers },
      );
      expect(cleanup.status()).toBe(204);
    }
  },
});
