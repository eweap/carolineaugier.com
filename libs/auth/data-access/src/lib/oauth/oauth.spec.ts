import * as oauth from "oauth4webapi";
import { afterEach, describe, expect, it, vi } from "vitest";

import { type CustomerAccountConfig } from "@carolineaugier/auth-util";

import { OAUTH_TRANSACTION_KEY, beginLogin, completeLogin } from "./oauth";

// RFC 7636 S256: base64url(SHA-256(verifier)), computed independently of the library.
async function s256(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );

  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

const config: CustomerAccountConfig = {
  storeDomain: "https://carolineaugier.myshopify.com",
  shopId: "83143131395",
  apiVersion: "2026-10",
  clientId: "client-123",
  redirectUri: "https://app.test/auth/callback",
  postLogoutRedirectUri: "https://app.test/",
};

const discovery = {
  issuer: "https://shopify.com/authentication/83143131395",
  authorization_endpoint:
    "https://shopify.com/authentication/83143131395/oauth/authorize",
  token_endpoint: "https://shopify.com/authentication/83143131395/oauth/token",
  end_session_endpoint: "https://shopify.com/authentication/83143131395/logout",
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

// oauth4webapi checks iat/exp against the real clock, so the claims use Date.now().
// The signature is not verified client-side, so the signature part is a placeholder.
function makeIdToken(nonce: string): string {
  function encode(value: unknown): string {
    return btoa(JSON.stringify(value))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const claims = {
    iss: discovery.issuer,
    aud: config.clientId,
    sub: "customer-1",
    iat: nowSeconds,
    exp: nowSeconds + 600,
    nonce,
  };

  return `${encode({ alg: "RS256" })}.${encode(claims)}.signature`;
}

function stubShopify(
  onToken: (body: URLSearchParams) => Response = () =>
    Response.json({
      access_token: "access-1",
      token_type: "bearer",
      expires_in: 3600,
    }),
) {
  const tokenRequests: URLSearchParams[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (String(input).endsWith("/.well-known/openid-configuration")) {
        return Response.json(discovery);
      }

      if (String(input).endsWith("/.well-known/customer-account-api")) {
        return Response.json({
          graphql_api:
            "https://shopify.com/83143131395/account/customer/api/2026-10/graphql",
        });
      }

      const body = new URLSearchParams(String(init?.body));

      tokenRequests.push(body);

      return onToken(body);
    }),
  );

  return { tokenRequests };
}

async function startTransaction(storage: Storage) {
  const authorizeUrl = await beginLogin(config, "/account", storage, () => NOW);
  const transaction = JSON.parse(
    storage.getItem(OAUTH_TRANSACTION_KEY) ?? "{}",
  ) as { state: string; nonce: string; codeVerifier: string };

  return { authorizeUrl, transaction };
}

function callbackUrl(params: Record<string, string>) {
  return new URL(`${config.redirectUri}?${new URLSearchParams(params)}`);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("beginLogin", () => {
  it("builds an S256 authorization request bound to the stored transaction", async () => {
    stubShopify();
    const storage = createStorage();

    const { authorizeUrl, transaction } = await startTransaction(storage);
    const params = authorizeUrl.searchParams;

    expect(authorizeUrl.origin + authorizeUrl.pathname).toBe(
      discovery.authorization_endpoint,
    );
    expect(params.get("client_id")).toBe(config.clientId);
    expect(params.get("scope")).toContain("customer-account-api:full");
    expect(params.get("state")).toBe(transaction.state);
    expect(params.get("nonce")).toBe(transaction.nonce);
    expect(params.get("code_challenge_method")).toBe("S256");
    expect(transaction.codeVerifier).toMatch(/^[A-Za-z0-9_-]{43,128}$/);
    expect(params.get("code_challenge")).toBe(
      await s256(transaction.codeVerifier),
    );
  });
});

describe("completeLogin", () => {
  it("exchanges the code with the verifier and never sends a client secret", async () => {
    const storage = createStorage();
    const { transaction } = await startTransaction(storage);
    const { tokenRequests } = stubShopify(() =>
      Response.json({
        access_token: "access-1",
        token_type: "bearer",
        expires_in: 3600,
        refresh_token: "refresh-1",
        id_token: makeIdToken(transaction.nonce),
      }),
    );

    const result = await completeLogin(
      config,
      callbackUrl({
        code: "auth-code",
        state: transaction.state,
        iss: discovery.issuer,
      }),
      storage,
      () => NOW,
    );

    expect(result.returnTo).toBe("/account");
    expect(result.tokens.refresh_token).toBe("refresh-1");
    expect(tokenRequests[0].get("grant_type")).toBe("authorization_code");
    expect(tokenRequests[0].get("code_verifier")).toBe(
      transaction.codeVerifier,
    );
    expect(tokenRequests[0].has("client_secret")).toBe(false);
  });

  it("rejects a state mismatch and consumes the transaction", async () => {
    stubShopify();
    const storage = createStorage();
    const { transaction } = await startTransaction(storage);

    await expect(
      completeLogin(
        config,
        callbackUrl({ code: "auth-code", state: "forged" }),
        storage,
        () => NOW,
      ),
    ).rejects.toBeInstanceOf(oauth.OperationProcessingError);

    await expect(
      completeLogin(
        config,
        callbackUrl({ code: "auth-code", state: transaction.state }),
        storage,
        () => NOW,
      ),
    ).rejects.toThrow("Transaction OAuth expirée");
  });

  it("rejects a transaction older than ten minutes", async () => {
    stubShopify();
    const storage = createStorage();
    const { transaction } = await startTransaction(storage);

    await expect(
      completeLogin(
        config,
        callbackUrl({ code: "auth-code", state: transaction.state }),
        storage,
        () => NOW + 11 * 60 * 1000,
      ),
    ).rejects.toThrow("Transaction OAuth expirée");
  });

  it("surfaces the error returned by Shopify on the callback", async () => {
    stubShopify();
    const storage = createStorage();
    const { transaction } = await startTransaction(storage);

    const failure = await completeLogin(
      config,
      callbackUrl({ error: "access_denied", state: transaction.state }),
      storage,
      () => NOW,
    ).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(oauth.AuthorizationResponseError);
    expect((failure as oauth.AuthorizationResponseError).error).toBe(
      "access_denied",
    );
  });

  it("rejects an id_token whose nonce does not match the transaction", async () => {
    const storage = createStorage();
    const { transaction } = await startTransaction(storage);
    stubShopify(() =>
      Response.json({
        access_token: "access-1",
        token_type: "bearer",
        expires_in: 3600,
        id_token: makeIdToken("another-nonce"),
      }),
    );

    await expect(
      completeLogin(
        config,
        callbackUrl({ code: "auth-code", state: transaction.state }),
        storage,
        () => NOW,
      ),
    ).rejects.toThrow(/nonce/);
  });
});
