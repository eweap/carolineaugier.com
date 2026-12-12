import { afterEach, describe, expect, it, vi } from "vitest";

import { sendContactMessage } from "./contact.mutations";

const message = {
  name: "Jeanne",
  email: "jeanne@example.com",
  body: "Bonjour",
};

describe("sendContactMessage", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("rejects when the contact service answers with an error status", async () => {
    vi.stubEnv("SHOPIFY_CONTACT_ENDPOINT", "https://contact.example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 400 })),
    );

    await expect(sendContactMessage(message)).rejects.toThrow("status 400");
  });

  it("resolves when the contact service answers with a success status", async () => {
    vi.stubEnv("SHOPIFY_CONTACT_ENDPOINT", "https://contact.example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 200 })),
    );

    await expect(sendContactMessage(message)).resolves.toBeUndefined();
  });
});
