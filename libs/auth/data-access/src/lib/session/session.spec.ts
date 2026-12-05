import * as oauth from "oauth4webapi";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  type CustomerAccountConfig,
  type CustomerSession,
  isRecoverableRefreshError,
} from "@carolineaugier/auth-util";

import {
  CUSTOMER_SESSION_KEY,
  loadCustomerSession,
  refreshCustomerSession,
  saveCustomerSession,
} from "./session";

const config: CustomerAccountConfig = {
  storeDomain: "https://carolineaugier.myshopify.com",
  shopId: "83143131395",
  apiVersion: "2026-10",
  clientId: "client-123",
  redirectUri: "https://app.test/auth/callback",
  postLogoutRedirectUri: "https://app.test/",
};

const NOW = Date.UTC(2026, 0, 1, 12);

function createStorage(): Storage {
  const values = new Map<string, string>();

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    clear: () => values.clear(),
    key: () => null,
    get length() {
      return values.size;
    },
  } as Storage;
}

function stubTokenEndpoint(onToken: () => Response) {
  const tokenRequests: URLSearchParams[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (String(input).endsWith("/.well-known/customer-account-api")) {
        return Response.json({
          graphql_api:
            "https://shopify.com/83143131395/account/customer/api/2026-10/graphql",
        });
      }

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

      tokenRequests.push(new URLSearchParams(String(init?.body)));

      return onToken();
    }),
  );

  return { tokenRequests };
}

const storedSession: CustomerSession = {
  accessToken: "access-old",
  refreshToken: "refresh-old",
  idToken: "id-old",
  expiresAt: NOW - 1,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("refreshCustomerSession", () => {
  it("stores the rotated refresh token returned by Shopify", async () => {
    const storage = createStorage();
    saveCustomerSession(storedSession, storage);
    stubTokenEndpoint(() =>
      Response.json({
        access_token: "access-new",
        token_type: "bearer",
        expires_in: 3600,
        refresh_token: "refresh-new",
      }),
    );

    const refreshed = await refreshCustomerSession(
      config,
      storedSession,
      storage,
      () => NOW,
    );

    expect(refreshed.refreshToken).toBe("refresh-new");
    expect(loadCustomerSession(storage)?.accessToken).toBe("access-new");
  });

  it("clears the session when Shopify rejects the refresh token", async () => {
    const storage = createStorage();
    saveCustomerSession(storedSession, storage);
    stubTokenEndpoint(() =>
      Response.json(
        { error: "invalid_grant", error_description: "expired" },
        { status: 400 },
      ),
    );

    const failure = await refreshCustomerSession(
      config,
      storedSession,
      storage,
      () => NOW,
    ).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(oauth.ResponseBodyError);
    expect(isRecoverableRefreshError(failure)).toBe(false);
    expect(storage.getItem(CUSTOMER_SESSION_KEY)).toBeNull();
  });

  it("keeps the session on a transient server error so the refresh can be retried", async () => {
    const storage = createStorage();
    saveCustomerSession(storedSession, storage);
    stubTokenEndpoint(() => new Response("unavailable", { status: 503 }));

    const failure = await refreshCustomerSession(
      config,
      storedSession,
      storage,
      () => NOW,
    ).catch((error: unknown) => error);

    expect(isRecoverableRefreshError(failure)).toBe(true);
    expect(loadCustomerSession(storage)).toEqual(storedSession);
  });

  it("keeps the session rotated by another tab when Shopify rejects the old refresh token", async () => {
    const storage = createStorage();
    const rotatedByOtherTab: CustomerSession = {
      ...storedSession,
      accessToken: "access-other-tab",
      refreshToken: "refresh-other-tab",
    };
    saveCustomerSession(rotatedByOtherTab, storage);
    stubTokenEndpoint(() =>
      Response.json(
        { error: "invalid_grant", error_description: "expired" },
        { status: 400 },
      ),
    );

    const refreshed = await refreshCustomerSession(
      config,
      storedSession,
      storage,
      () => NOW,
    );

    expect(refreshed).toEqual(rotatedByOtherTab);
    expect(loadCustomerSession(storage)).toEqual(rotatedByOtherTab);
  });

  it("shares a single token request between concurrent callers", async () => {
    const storage = createStorage();
    saveCustomerSession(storedSession, storage);
    const { tokenRequests } = stubTokenEndpoint(() =>
      Response.json({
        access_token: "access-new",
        token_type: "bearer",
        expires_in: 3600,
      }),
    );

    const [first, second] = await Promise.all([
      refreshCustomerSession(config, storedSession, storage, () => NOW),
      refreshCustomerSession(config, storedSession, storage, () => NOW),
    ]);

    expect(tokenRequests).toHaveLength(1);
    expect(tokenRequests[0].get("grant_type")).toBe("refresh_token");
    expect(tokenRequests[0].get("refresh_token")).toBe("refresh-old");
    expect(first).toBe(second);
  });
});
