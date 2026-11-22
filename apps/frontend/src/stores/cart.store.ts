import { computed } from "vue";
import { useStorage } from "@vueuse/core";
import { useMutation, useQuery } from "@tanstack/vue-query";
import { defineStore } from "pinia";

import { cartMutations, cartQueries } from "@carolineaugier/cart";

const CART_ID_STORAGE_KEY = "cartId";

function isCartNotFoundError(error: unknown) {
  return error instanceof Error && error.name === "CartNotFoundError";
}

export const useCartStore = defineStore("cart", () => {
  const cartId = useStorage<string | null>(CART_ID_STORAGE_KEY, null);
  const { data: cart } = useQuery(cartQueries.getCart());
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

  const addToCartErrorMessage = computed(
    () => createCartErrors.value?.message ?? addCartLinesErrors.value?.message,
  );

  function setCartId(nextCartId: string | null) {
    cartId.value = nextCartId;
  }

  function clearCart() {
    cartId.value = null;
  }

  async function addToCart(merchandiseId: string, quantity: number) {
    const lines = [{ merchandiseId, quantity }];
    const currentCartId = cartId.value;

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
  }

  return {
    cart,

    cartId,
    setCartId,
    clearCart,

    addToCart,
    isAddToCartPending,
    addToCartErrorMessage,
  };
});
