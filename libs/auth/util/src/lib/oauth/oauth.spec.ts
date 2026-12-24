import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type CustomerAccountConfig } from "../config/config";
import { buildLogoutUrl, sanitizeReturnTo } from "./oauth";

const config: CustomerAccountConfig = {
  storeDomain: "https://carolineaugier.myshopify.com",
  shopId: "83143131395",
  apiVersion: "2026-10",
  clientId: "client-123",
  redirectUri: "https://app.test/auth/callback",
  postLogoutRedirectUri: "https://app.test/",
};

const endSessionEndpoint =
  "https://shopify.com/authentication/83143131395/logout";

const discoveryDocument = {
  issuer: "https://shopify.com/authentication/83143131395",
  authorization_endpoint:
    "https://shopify.com/authentication/83143131395/oauth/authorize",
  token_endpoint: "https://shopify.com/authentication/83143131395/oauth/token",
  end_session_endpoint: endSessionEndpoint,
};

const customerAccountApiDocument = {
  graphql_api:
    "https://shopify.com/83143131395/account/customer/api/2026-10/graphql",
  mcp_api: "https://shopify.com/83143131395/account/customer/api/mcp",
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request) => {
      if (String(input).endsWith("/.well-known/customer-account-api")) {
        return Response.json(customerAccountApiDocument);
      }

      return Response.json(discoveryDocument);
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("buildLogoutUrl", () => {
  it("ends the Shopify session with the id_token hint", async () => {
    const logoutUrl = await buildLogoutUrl(config, "id-token-value");

    expect(fetch).toHaveBeenCalledWith(
      "https://carolineaugier.myshopify.com/.well-known/openid-configuration",
    );
    expect(logoutUrl.origin + logoutUrl.pathname).toBe(endSessionEndpoint);
    expect(logoutUrl.searchParams.get("id_token_hint")).toBe("id-token-value");
    expect(logoutUrl.searchParams.get("post_logout_redirect_uri")).toBe(
      config.postLogoutRedirectUri,
    );
  });

  it("only returns to the site when no id_token is available", async () => {
    expect((await buildLogoutUrl(config, undefined)).href).toBe(
      config.postLogoutRedirectUri,
    );
  });

  it("rejects when the discovery document is unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("unavailable", { status: 503 })),
    );

    await expect(
      buildLogoutUrl(
        { ...config, storeDomain: "https://unavailable.myshopify.com" },
        "id-token-value",
      ),
    ).rejects.toThrow("Customer account discovery failed (503)");
  });
});

describe("sanitizeReturnTo", () => {
  it.each([
    ["/account", "/account"],
    ["https://evil.test", "/"],
    ["//evil.test", "/"],
    ["/\\evil.test", "/"],
    ["/\t/evil.test", "/"],
    ["/\n/evil.test", "/"],
    [null, "/"],
  ])("sanitizes %s", (value, expected) => {
    expect(sanitizeReturnTo(value)).toBe(expected);
  });
});
