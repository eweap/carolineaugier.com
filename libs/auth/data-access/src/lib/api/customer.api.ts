import {
  type CustomerAccountConfig,
  type CustomerSession,
  getGraphqlUrl,
} from "@carolineaugier/auth-util";

export class CustomerApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "CustomerApiError";
    this.status = status;
  }
}

async function postGraphql<T>(
  graphqlUrl: string,
  accessToken: string,
  query: string,
  variables: Record<string, unknown>,
): Promise<T> {
  // The token is passed raw in the Authorization header, without a Bearer prefix.
  const response = await fetch(graphqlUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: accessToken,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new CustomerApiError(
      `Customer Account API request failed with status ${response.status}`,
      response.status,
    );
  }

  const payload = (await response.json()) as {
    data?: T;
    errors?: { message: string }[];
  };

  if (payload.errors?.length || !payload.data) {
    throw new CustomerApiError(
      payload.errors?.[0]?.message ?? "Réponse Customer Account API invalide",
    );
  }

  return payload.data;
}

// On 401, the token is refreshed once and then the request is replayed.
export async function queryCustomerAccount<T>({
  config,
  query,
  variables = {},
  session,
  refresh,
}: {
  config: CustomerAccountConfig;
  query: string;
  variables?: Record<string, unknown>;
  session: CustomerSession;
  refresh: () => Promise<CustomerSession>;
}): Promise<T> {
  const graphqlUrl = await getGraphqlUrl(config);

  try {
    return await postGraphql<T>(
      graphqlUrl,
      session.accessToken,
      query,
      variables,
    );
  } catch (error) {
    if (!(error instanceof CustomerApiError) || error.status !== 401) {
      throw error;
    }

    const refreshed = await refresh();

    return postGraphql<T>(graphqlUrl, refreshed.accessToken, query, variables);
  }
}
