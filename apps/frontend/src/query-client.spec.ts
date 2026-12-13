import { QueryClient } from "@tanstack/vue-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import { queryClientConfig } from "./query-client";

const { error } = vi.hoisted(() => ({ error: vi.fn() }));

vi.mock("@carolineaugier/ui", () => ({
  useToast: () => ({ error }),
}));

const GENERIC_MESSAGE =
  "Une erreur est survenue. Veuillez réessayer dans quelques instants.";

describe("queryClientConfig", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    error.mockReset();
  });

  it("shows a generic toast, identified by query hash, when a query fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const client = new QueryClient(queryClientConfig);
    const queryKey = ["PRODUCTS"];

    await expect(
      client.fetchQuery({
        queryKey,
        queryFn: () => Promise.reject(new Error("boom")),
        retry: false,
      }),
    ).rejects.toThrow("boom");

    const query = client.getQueryCache().find({ queryKey });
    expect(error).toHaveBeenCalledWith(GENERIC_MESSAGE, {
      id: query?.queryHash,
    });
  });

  it("logs but does not toast when the call opts out with errorToast: false", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const client = new QueryClient(queryClientConfig);

    await expect(
      client.fetchQuery({
        queryKey: ["CUSTOMER"],
        queryFn: () => Promise.reject(new Error("boom")),
        meta: { errorToast: false },
        retry: false,
      }),
    ).rejects.toThrow("boom");

    expect(consoleError).toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("shows a generic toast when a mutation fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const client = new QueryClient(queryClientConfig);
    const mutation = client.getMutationCache().build(client, {
      mutationFn: () => Promise.reject(new Error("boom")),
      retry: false,
    });

    await expect(mutation.execute(undefined)).rejects.toThrow("boom");

    expect(error).toHaveBeenCalledWith(GENERIC_MESSAGE, { id: undefined });
  });
});
