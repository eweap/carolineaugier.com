import * as oauth from "oauth4webapi";

// Early refresh, 2 minutes before the actual expiration.
const EXPIRY_MARGIN_MS = 120 * 1000;

export type CustomerSession = {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  expiresAt: number;
};

export function toCustomerSession(
  tokens: oauth.TokenEndpointResponse,
  now: number,
  previous?: CustomerSession,
): CustomerSession {
  // Without expires_in, the session is already expired and is refreshed on next use.
  const expiresInMs = (tokens.expires_in ?? 0) * 1000;

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? previous?.refreshToken,
    idToken: tokens.id_token ?? previous?.idToken,
    expiresAt: now + expiresInMs - EXPIRY_MARGIN_MS,
  };
}

export function isSessionExpired(
  session: CustomerSession,
  now: number,
): boolean {
  return session.expiresAt <= now;
}

function isTransientStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

// Transient errors: the session is kept and the refresh can be retried.
// A 503 without a JSON body is reported by oauth4webapi as OperationProcessingError with the Response as cause.
export function isRecoverableRefreshError(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true;
  }

  if (error instanceof oauth.ResponseBodyError) {
    return isTransientStatus(error.status);
  }

  if (
    error instanceof oauth.OperationProcessingError &&
    error.cause instanceof Response
  ) {
    return isTransientStatus(error.cause.status);
  }

  return false;
}
