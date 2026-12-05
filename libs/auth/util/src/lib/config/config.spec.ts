import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readCustomerAccountConfig } from "./config";

const env = {
  SHOPIFY_STORE_DOMAIN: "https://carolineaugier.myshopify.com",
  SHOPIFY_CUSTOMER_SHOP_ID: "83143131395",
  SHOPIFY_API_VERSION: "2026-10",
  SHOPIFY_CUSTOMER_CLIENT_ID: "client-123",
  SHOPIFY_CUSTOMER_REDIRECT_URI: "https://app.test/auth/callback",
};

describe("readCustomerAccountConfig", () => {
  beforeEach(() => {
    for (const [key, value] of Object.entries(env)) {
      vi.stubEnv(key, value);
    }
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("falls back to the site root when the post-logout URI is empty", () => {
    vi.stubEnv("SHOPIFY_CUSTOMER_POST_LOGOUT_URI", "");

    expect(readCustomerAccountConfig().postLogoutRedirectUri).toBe(
      "https://app.test/",
    );
  });

  it("requires the store domain used for OIDC discovery", () => {
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "");

    expect(() => readCustomerAccountConfig()).toThrow("SHOPIFY_STORE_DOMAIN");
  });
});
