import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCartStore } from "./cart.store";

const { cartMocks, authState, mutationErrors } = await vi.hoisted(async () => {
  const { reactive, ref } = await import("vue");
  const addCartLines = vi.fn();
  const createCart = vi.fn();
  const resetAddCartLines = vi.fn();
  const updateCartBuyerIdentity = vi.fn();
  const fetchQuery = vi.fn();
  const toastInfo = vi.fn();
  const toastWarning = vi.fn();

  return {
    cartMocks: {
      addCartLines,
      createCart,
      resetAddCartLines,
      updateCartBuyerIdentity,
      fetchQuery,
      toastInfo,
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
  useQueryClient: () => ({ fetchQuery: cartMocks.fetchQuery }),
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
  cartQueries: {
    getCart: (id?: string | null) => ({ queryKey: ["CART", id] }),
  },
}));

vi.mock("@carolineaugier/auth", () => ({
  useAuthStore: () => authState,
}));

vi.mock("@carolineaugier/ui", () => ({
  useToast: () => ({
    info: cartMocks.toastInfo,
    warning: cartMocks.toastWarning,
  }),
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

  describe("startCheckout", () => {
    beforeEach(() => {
      vi.stubGlobal("location", { assign: vi.fn() });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("redirects to the checkout URL of the reloaded stored cart", async () => {
      localStorage.setItem("cartId", "cart-1");
      cartMocks.fetchQuery.mockResolvedValueOnce({
        id: "cart-1",
        checkoutUrl: "https://shop.example/checkouts/cart-1",
        totalQuantity: 2,
      });
      const store = useCartStore();

      await store.startCheckout();

      expect(cartMocks.fetchQuery).toHaveBeenCalledWith(
        expect.objectContaining({ queryKey: ["CART", "cart-1"], staleTime: 0 }),
      );
      expect(window.location.assign).toHaveBeenCalledWith(
        "https://shop.example/checkouts/cart-1",
      );
    });

    it("does not redirect an empty cart and informs the customer", async () => {
      localStorage.setItem("cartId", "cart-1");
      cartMocks.fetchQuery.mockResolvedValueOnce({
        id: "cart-1",
        checkoutUrl: "https://shop.example/checkouts/cart-1",
        totalQuantity: 0,
      });
      const store = useCartStore();

      await store.startCheckout();

      expect(window.location.assign).not.toHaveBeenCalled();
      expect(cartMocks.toastInfo).toHaveBeenCalledWith(
        "Votre panier est vide.",
        {
          id: "cart-empty",
        },
      );
    });

    it("forgets the stored cart when Shopify no longer finds it", async () => {
      localStorage.setItem("cartId", "expired-cart");
      cartMocks.fetchQuery.mockResolvedValueOnce(null);
      const store = useCartStore();

      await store.startCheckout();

      expect(store.cartId).toBeNull();
      expect(window.location.assign).not.toHaveBeenCalled();
      expect(cartMocks.toastWarning).toHaveBeenCalledWith(
        "Votre panier n'est plus disponible. Ajoutez de nouveau vos articles.",
        { id: "cart-not-found" },
      );
    });

    it("does not redirect and releases the pending state when the reload fails", async () => {
      localStorage.setItem("cartId", "cart-1");
      cartMocks.fetchQuery.mockRejectedValueOnce(new Error("Network error"));
      const store = useCartStore();

      await expect(store.startCheckout()).resolves.toBeUndefined();

      expect(window.location.assign).not.toHaveBeenCalled();
      expect(store.isCheckoutPending).toBe(false);
    });
  });
});
