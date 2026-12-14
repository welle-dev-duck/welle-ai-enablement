import { request } from "@playwright/test";

export default async function teardown() {
  const control = await request.newContext();
  try {
    const response = await control.post(
      "http://127.0.0.1:4300/__e2e/shutdown",
      { headers: { authorization: "Bearer " + process.env.E2E_CONTROL_TOKEN } },
    );
    if (response.status() !== 202)
      throw new Error("Browser fixture cleanup failed.");
  } finally {
    await control.dispose();
  }
}
