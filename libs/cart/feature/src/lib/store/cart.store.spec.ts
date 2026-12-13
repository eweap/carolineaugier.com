import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCartStore } from "./cart.store";

const { cartMocks, authState, mutationErrors } = await vi.hoisted(async () => {
  const { reactive, ref } = await import("vue");
  const addCartLines = vi.fn();
  const createCart = vi.fn();
  const resetAddCartLines = vi.fn();
  const updateCartBuyerIdentity = vi.fn();
  const toastWarning = vi.fn();

  return {
    cartMocks: {
      addCartLines,
      createCart,
      resetAddCartLines,
      updateCartBuyerIdentity,
      toastWarning,
    },
    mutationErrors: {
      createCart: ref<Error | null>(null),
      addCartLines: ref<Error | null>(null),
    },
    authState: reactive<{ session: { accessToken: string } | null }>({
      session: null,
    }),
  };
});

vi.mock("@tanstack/vue-query", () => ({
  useMutation: (options: {
    mutationFn: (...args: unknown[]) => unknown;
    error?: unknown;
  }) => ({
    mutateAsync: options.mutationFn,
    reset: cartMocks.resetAddCartLines,
    isPending: { value: false },
    error: options.error ?? { value: null },
  }),
  useQuery: () => ({ data: { value: undefined } }),
}));

vi.mock("@carolineaugier/cart-data-access", () => ({
  cartMutations: {
    createCart: () => ({
      mutationFn: cartMocks.createCart,
      error: mutationErrors.createCart,
    }),
    addCartLines: () => ({
      mutationFn: cartMocks.addCartLines,
      error: mutationErrors.addCartLines,
    }),
    updateCartBuyerIdentity: () => ({
      mutationFn: cartMocks.updateCartBuyerIdentity,
    }),
  },
  cartQueries: { getCart: () => ({}) },
}));

vi.mock("@carolineaugier/auth", () => ({
  useAuthStore: () => authState,
}));

vi.mock("@carolineaugier/ui", () => ({
  useToast: () => ({ warning: cartMocks.toastWarning }),
}));

describe("useCartStore", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    authState.session = null;
    mutationErrors.createCart.value = null;
    mutationErrors.addCartLines.value = null;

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

  it("shows a generic French message instead of the technical error", () => {
    mutationErrors.addCartLines.value = new Error("Fail to update cart");

    const store = useCartStore();

    expect(store.addToCartErrorMessage).toBe(
      "Une erreur est survenue. Veuillez réessayer dans quelques instants.",
    );
  });

  it("keeps the cart and does not rethrow errors unrelated to a missing cart", async () => {
    const error = new Error("Network error");
    localStorage.setItem("cartId", "existing-cart");
    cartMocks.addCartLines.mockRejectedValueOnce(error);

    const store = useCartStore();

    await expect(store.addToCart("variant-1", 1)).resolves.toBeUndefined();

    expect(cartMocks.createCart).not.toHaveBeenCalled();
    expect(store.cartId).toBe("existing-cart");
  });

  it("warns the customer when the cart cannot be linked", async () => {
    localStorage.setItem("cartId", "existing-cart");
    authState.session = { accessToken: "customer-token" };
    cartMocks.updateCartBuyerIdentity.mockRejectedValueOnce(
      new Error("Fail to update cart buyer identity"),
    );

    useCartStore();

    await vi.waitFor(() => {
      expect(cartMocks.toastWarning).toHaveBeenCalledWith(
        "Le panier n'a pas pu être lié à votre compte.",
        { id: "cart-link-error" },
      );
    });
  });
});
