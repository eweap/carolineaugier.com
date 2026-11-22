import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCartStore } from "./cart.store";

const cartMocks = vi.hoisted(() => {
  const addCartLines = vi.fn();
  const createCart = vi.fn();
  const resetAddCartLines = vi.fn();

  return {
    addCartLines,
    createCart,
    resetAddCartLines,
  };
});

vi.mock("@tanstack/vue-query", () => ({
  useMutation: (options: {
    mutationFn: (...args: unknown[]) => unknown;
  }) => ({
    mutateAsync: options.mutationFn,
    reset: cartMocks.resetAddCartLines,
    isPending: { value: false },
    error: { value: null },
  }),
  useQuery: () => ({ data: { value: undefined } }),
}));

vi.mock("@carolineaugier/cart", () => ({
  cartMutations: {
    createCart: () => ({ mutationFn: cartMocks.createCart }),
    addCartLines: () => ({ mutationFn: cartMocks.addCartLines }),
  },
  cartQueries: { getCart: () => ({}) },
}));

describe("useCartStore", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();

    setActivePinia(createPinia());
  });

  it("creates a new cart when the stored cart no longer exists", async () => {
    const cart = { id: "new-cart", totalQuantity: 1 };
    const lines = [{ merchandiseId: "variant-1", quantity: 1 }];
    const error = new Error("The specified cart does not exist.");
    error.name = "CartNotFoundError";
    localStorage.setItem("cartId", "expired-cart");
    cartMocks.addCartLines.mockRejectedValueOnce(error);
    cartMocks.createCart.mockResolvedValueOnce(cart);

    const store = useCartStore();

    await expect(store.addToCart("variant-1", 1)).resolves.toEqual(cart);

    expect(cartMocks.addCartLines).toHaveBeenCalledWith({
      cartId: "expired-cart",
      lines,
    });
    expect(cartMocks.resetAddCartLines).toHaveBeenCalledOnce();
    expect(cartMocks.createCart).toHaveBeenCalledWith({ lines });
    expect(store.cartId).toBe(cart.id);
  });

  it("preserves the cart and surfaces errors unrelated to a missing cart", async () => {
    const error = new Error("Network error");
    localStorage.setItem("cartId", "existing-cart");
    cartMocks.addCartLines.mockRejectedValueOnce(error);

    const store = useCartStore();

    await expect(store.addToCart("variant-1", 1)).rejects.toBe(error);

    expect(cartMocks.createCart).not.toHaveBeenCalled();
    expect(store.cartId).toBe("existing-cart");
  });
});
