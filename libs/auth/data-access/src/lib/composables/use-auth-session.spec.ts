import { afterEach, describe, expect, it, vi } from "vitest";

import { type CustomerSession } from "@carolineaugier/auth-util";

import { CUSTOMER_SESSION_KEY, saveCustomerSession } from "../session/session";
import { useAuthSession } from "./use-auth-session";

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

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("useAuthSession", () => {
  it("drops the session when an expired session cannot be refreshed", async () => {
    vi.stubEnv("SHOPIFY_CUSTOMER_SHOP_ID", "83143131395");
    vi.stubEnv("SHOPIFY_API_VERSION", "2026-10");
    vi.stubEnv("SHOPIFY_CUSTOMER_CLIENT_ID", "client-123");
    vi.stubEnv(
      "SHOPIFY_CUSTOMER_REDIRECT_URI",
      "https://app.test/auth/callback",
    );

    const storage = createStorage();
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { error: "invalid_grant", error_description: "expired" },
          { status: 400 },
        ),
      ),
    );

    const expired: CustomerSession = {
      accessToken: "access-old",
      refreshToken: "refresh-old",
      idToken: "id-old",
      expiresAt: 0,
    };
    saveCustomerSession(expired, storage);

    const auth = useAuthSession();

    expect(await auth.ensureValidSession()).toBeNull();
    expect(auth.isAuthenticated.value).toBe(false);
    expect(auth.expiredNotice.value).toBe(true);
    expect(storage.getItem(CUSTOMER_SESSION_KEY)).toBeNull();
  });
});
