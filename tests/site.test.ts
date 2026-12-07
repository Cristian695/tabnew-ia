import { describe, expect, it } from "vitest";

import { BASE_URL, UNKNOWN_PATH } from "./server";

describe("production server", () => {
  it("returns 200 and shows the construction notice on the home page", async () => {
    const response = await fetch(BASE_URL);

    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toContain("Em construção");
  });

  it("returns 404 for an address that does not exist", async () => {
    const response = await fetch(`${BASE_URL}${UNKNOWN_PATH}`);

    expect(response.status).toBe(404);
  });
});
