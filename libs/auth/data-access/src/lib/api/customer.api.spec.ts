import { afterEach, describe, expect, it, vi } from "vitest";

import {
  type CustomerAccountConfig,
  type CustomerSession,
} from "@carolineaugier/auth-util";

import { queryCustomerAccount } from "./customer.api";

const config: CustomerAccountConfig = {
  storeDomain: "https://carolineaugier.myshopify.com",
  shopId: "83143131395",
  apiVersion: "2026-10",
  clientId: "client-123",
  redirectUri: "https://app.test/auth/callback",
  postLogoutRedirectUri: "https://app.test/",
};

const session: CustomerSession = {
  accessToken: "access-old",
  refreshToken: "refresh-old",
  idToken: "id-old",
  expiresAt: Date.UTC(2026, 0, 1, 13),
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("queryCustomerAccount", () => {
  it("replays the request once with the refreshed token after a 401", async () => {
    const authorizations: (string | null)[] = [];

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
        if (String(input).endsWith("/.well-known/openid-configuration")) {
          return Response.json({
            issuer: "https://shopify.com/authentication/83143131395",
            authorization_endpoint:
              "https://shopify.com/authentication/83143131395/oauth/authorize",
            token_endpoint:
              "https://shopify.com/authentication/83143131395/oauth/token",
            end_session_endpoint:
              "https://shopify.com/authentication/83143131395/logout",
          });
        }

        if (String(input).endsWith("/.well-known/customer-account-api")) {
          return Response.json({
            graphql_api:
              "https://shopify.com/83143131395/account/customer/api/2026-10/graphql",
          });
        }

        authorizations.push(new Headers(init?.headers).get("Authorization"));

        return authorizations.length === 1
          ? new Response("unauthorized", { status: 401 })
          : Response.json({ data: { customer: { id: "gid://1" } } });
      }),
    );
    const refresh = vi.fn(async () => ({
      ...session,
      accessToken: "access-new",
    }));

    const data = await queryCustomerAccount<{ customer: { id: string } }>({
      config,
      query: "query { customer { id } }",
      session,
      refresh,
    });

    expect(data).toEqual({ customer: { id: "gid://1" } });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(authorizations).toEqual(["access-old", "access-new"]);
  });
});
