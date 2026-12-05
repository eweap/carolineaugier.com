import * as oauth from "oauth4webapi";
import { describe, expect, it } from "vitest";

import {
  type CustomerSession,
  isRecoverableRefreshError,
  isSessionExpired,
  toCustomerSession,
} from "./session";

const NOW = Date.UTC(2026, 0, 1, 12);

const previousSession: CustomerSession = {
  accessToken: "access-old",
  refreshToken: "refresh-old",
  idToken: "id-old",
  expiresAt: NOW - 1,
};

describe("toCustomerSession", () => {
  it("expires the session two minutes before the token lifetime ends", () => {
    const session = toCustomerSession(
      { access_token: "access-1", token_type: "bearer", expires_in: 3600 },
      NOW,
    );

    expect(session.expiresAt).toBe(NOW + 3600 * 1000 - 120 * 1000);
    expect(isSessionExpired(session, session.expiresAt - 1)).toBe(false);
    expect(isSessionExpired(session, session.expiresAt)).toBe(true);
  });

  it("keeps the previous refresh and id tokens when the response omits them", () => {
    const session = toCustomerSession(
      { access_token: "access-2", token_type: "bearer", expires_in: 3600 },
      NOW,
      previousSession,
    );

    expect(session.accessToken).toBe("access-2");
    expect(session.refreshToken).toBe("refresh-old");
    expect(session.idToken).toBe("id-old");
  });
});

describe("isRecoverableRefreshError", () => {
  function responseBodyError(status: number) {
    return new oauth.ResponseBodyError("token request failed", {
      cause: { error: "server_error" },
      response: new Response(null, { status }),
    });
  }

  it.each([
    [new TypeError("Failed to fetch"), true],
    [responseBodyError(429), true],
    [responseBodyError(502), true],
    [responseBodyError(400), false],
    [
      new oauth.OperationProcessingError("unavailable", {
        cause: new Response(null, { status: 503 }),
      }),
      true,
    ],
  ])("classifies %s", (error, expected) => {
    expect(isRecoverableRefreshError(error)).toBe(expected);
  });
});
