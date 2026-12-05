import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCartStore } from "./cart.store";

const { cartMocks, authState } = await vi.hoisted(async () => {
  const { reactive } = await import("vue");
  const addCartLines = vi.fn();
  const createCart = vi.fn();
  const resetAddCartLines = vi.fn();
  const updateCartBuyerIdentity = vi.fn();

  return {
    cartMocks: {
      addCartLines,
      createCart,
      resetAddCartLines,
      updateCartBuyerIdentity,
    },
    authState: reactive<{ session: { accessToken: string } | null }>({
      session: null,
    }),
  };
});

vi.mock("@tanstack/vue-query", () => ({
  useMutation: (options: { mutationFn: (...args: unknown[]) => unknown }) => ({
    mutateAsync: options.mutationFn,
    reset: cartMocks.resetAddCartLines,
    isPending: { value: false },
    error: { value: null },
  }),
  useQuery: () => ({ data: { value: undefined } }),
}));

vi.mock("@carolineaugier/cart-data-access", () => ({
  cartMutations: {
    createCart: () => ({ mutationFn: cartMocks.createCart }),
    addCartLines: () => ({ mutationFn: cartMocks.addCartLines }),
    updateCartBuyerIdentity: () => ({
      mutationFn: cartMocks.updateCartBuyerIdentity,
    }),
  },
  cartQueries: { getCart: () => ({}) },
}));

vi.mock("@carolineaugier/auth", () => ({
  useAuthStore: () => authState,
}));

describe("useCartStore", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    authState.session = null;

    setActivePinia(createPinia());
  });

  it("links the stored cart to the logged-in customer", () => {
    localStorage.setItem("cartId", "existing-cart");
    authState.session = { accessToken: "customer-token" };

    useCartStore();

    expect(cartMocks.updateCartBuyerIdentity).toHaveBeenCalledWith({
      cartId: "existing-cart",
      customerAccessToken: "customer-token",
    });
  });

  it("detaches the cart from the customer on logout", async () => {
    localStorage.setItem("cartId", "existing-cart");
    authState.session = { accessToken: "customer-token" };
    useCartStore();
    cartMocks.updateCartBuyerIdentity.mockClear();

    authState.session = null;
    await nextTick();

    expect(cartMocks.updateCartBuyerIdentity).toHaveBeenCalledWith({
      cartId: "existing-cart",
      customerAccessToken: null,
    });
  });

  it("does not link an anonymous cart", async () => {
    const store = useCartStore();

    store.setCartId("anonymous-cart");
    await nextTick();

    expect(cartMocks.updateCartBuyerIdentity).not.toHaveBeenCalled();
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
