import { describe, expect, it } from "vitest";

import { getDisplayErrorMessage } from "./error";

describe("getDisplayErrorMessage", () => {
  it("explains a network failure", () => {
    expect(getDisplayErrorMessage(new TypeError("Failed to fetch"))).toBe(
      "Connexion impossible. Vérifiez votre connexion internet.",
    );
  });

  it("never exposes the technical message of an API error", () => {
    const error = new Error("Fail to create cart", {
      cause: { graphQLErrors: [{ message: "Variant is out of stock" }] },
    });

    expect(getDisplayErrorMessage(error)).toBe(
      "Une erreur est survenue. Veuillez réessayer dans quelques instants.",
    );
  });

  it("falls back to the generic message for unknown values", () => {
    expect(getDisplayErrorMessage("boom")).toBe(
      "Une erreur est survenue. Veuillez réessayer dans quelques instants.",
    );
  });
});
