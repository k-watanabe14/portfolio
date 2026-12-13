import { expect, test } from "@playwright/test";

test("ページは、ほかのサイトに埋め込まれず、型の推測もさせない", async ({ request }) => {
  const response = await request.get("/ja");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});
