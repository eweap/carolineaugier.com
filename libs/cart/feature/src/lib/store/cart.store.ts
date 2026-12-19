import { computed, ref, watch } from "vue";
import { useStorage } from "@vueuse/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { defineStore } from "pinia";

import { useAuthStore } from "@carolineaugier/auth";
import { cartMutations, cartQueries } from "@carolineaugier/cart-data-access";
import { getDisplayErrorMessage } from "@carolineaugier/common";
import { useToast } from "@carolineaugier/ui";

const CART_ID_STORAGE_KEY = "cartId";

function isCartNotFoundError(error: unknown) {
  return error instanceof Error && error.name === "CartNotFoundError";
}

export const useCartStore = defineStore("cart", () => {
  const queryClient = useQueryClient();
  const cartId = useStorage<string | null>(CART_ID_STORAGE_KEY, null);
  const { data: cart } = useQuery(cartQueries.getCart());
  const authStore = useAuthStore();
  const toast = useToast();
  const isCheckoutPending = ref(false);
  const { mutateAsync: updateCartBuyerIdentity } = useMutation(
    cartMutations.updateCartBuyerIdentity(),
  );

  // Attaches the logged-in customer to the cart, and detaches it on logout.
  watch(
    [() => authStore.session?.accessToken ?? null, cartId],
    async (
      [customerAccessToken, currentCartId],
      [previousCustomerAccessToken],
    ) => {
      if (!currentCartId) {
        return;
      }

      // Anonymous cart without a previous session: nothing to link.
      if (!customerAccessToken && !previousCustomerAccessToken) {
        return;
      }

      try {
        await updateCartBuyerIdentity({
          cartId: currentCartId,
          customerAccessToken,
        });
      } catch (error) {
        console.error("Liaison du panier impossible", error);
        toast.warning("Le panier n'a pas pu être lié à votre compte.", {
          id: "cart-link-error",
        });
      }
    },
    { immediate: true },
  );

  const {
    mutateAsync: createCart,
    isPending: isCreateCartPending,
    error: createCartErrors,
  } = useMutation(cartMutations.createCart());
  const {
    mutateAsync: addCartLines,
    reset: resetAddCartLines,
    isPending: isAddCartLinesPending,
    error: addCartLinesErrors,
  } = useMutation(cartMutations.addCartLines());

  const isAddToCartPending = computed(
    () => isCreateCartPending.value || isAddCartLinesPending.value,
  );

  const addToCartErrorMessage = computed(() => {
    const error = createCartErrors.value ?? addCartLinesErrors.value;

    return error ? getDisplayErrorMessage(error) : undefined;
  });

  function setCartId(nextCartId: string | null) {
    cartId.value = nextCartId;
  }

  function clearCart() {
    cartId.value = null;
  }

  async function addToCart(merchandiseId: string, quantity: number) {
    const lines = [{ merchandiseId, quantity }];
    const currentCartId = cartId.value;

    // Errors are not rethrown: they are exposed through addToCartErrorMessage.
    try {
      if (currentCartId) {
        try {
          return await addCartLines({
            cartId: currentCartId,
            lines,
          });
        } catch (error) {
          if (!isCartNotFoundError(error)) {
            throw error;
          }

          resetAddCartLines();
          clearCart();
        }
      }

      const cart = await createCart({ lines });

      setCartId(cart.id);

      return cart;
    } catch {
      return undefined;
    }
  }

  async function startCheckout() {
    const currentCartId = cartId.value;

    if (!currentCartId || isCheckoutPending.value) {
      return;
    }

    isCheckoutPending.value = true;

    try {
      // staleTime: 0 forces a request so the checkout URL and totals are current, even if the cart is cached.
      const freshCart = await queryClient.fetchQuery({
        ...cartQueries.getCart(currentCartId),
        staleTime: 0,
      });

      if (!freshCart) {
        clearCart();
        toast.warning(
          "Votre panier n'est plus disponible. Ajoutez de nouveau vos articles.",
          { id: "cart-not-found" },
        );

        return;
      }

      if (freshCart.totalQuantity === 0) {
        toast.info("Votre panier est vide.", { id: "cart-empty" });

        return;
      }

      window.location.assign(freshCart.checkoutUrl);
    } catch {
      // The global query error handler already displays the error.
    } finally {
      isCheckoutPending.value = false;
    }
  }

  return {
    cart,

    cartId,
    setCartId,
    clearCart,

    addToCart,
    isAddToCartPending,
    addToCartErrorMessage,

    startCheckout,
    isCheckoutPending,
  };
});
