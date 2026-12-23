import { h, provide } from "vue";
import type { Decorator } from "@storybook/vue3-vite";
import { QueryClient, VUE_QUERY_CLIENT } from "@tanstack/vue-query";
import { createPinia, setActivePinia } from "pinia";

import { useCartStore } from "../src/lib/store/cart.store";

export type CartStoryMocks = {
  isCheckoutPending?: boolean;
};

// Provides a fresh Pinia and Vue Query client per story, with the checkout mocked
// so that no request is sent and no redirection happens.
export function withCartStore(
  ...[story, context]: Parameters<Decorator>
): ReturnType<Decorator> {
  const mocks: CartStoryMocks = context.parameters.cart ?? {};

  setActivePinia(createPinia());
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  // The store runs useQuery(), so it has to be created below the provider.
  const Inner = {
    setup() {
      const cartStore = useCartStore();
      cartStore.isCheckoutPending = mocks.isCheckoutPending ?? false;
      cartStore.startCheckout = () => Promise.resolve();

      return () => h(story());
    },
  };

  return {
    setup() {
      provide(VUE_QUERY_CLIENT, queryClient);

      return () => h(Inner);
    },
  };
}
