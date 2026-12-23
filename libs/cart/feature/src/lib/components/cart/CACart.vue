<script setup lang="ts">
import { computed } from "vue";
import { useMutation } from "@tanstack/vue-query";
import CheckoutIcon from "~icons/material-symbols/shopping-cart-checkout-outline";
import EmptyCartIcon from "~icons/material-symbols/shopping-cart-outline";

import { cartMutations } from "@carolineaugier/cart-data-access";
import type { Cart } from "@carolineaugier/cart-types";
import { CACartItem } from "@carolineaugier/cart-ui";
import { getPrice } from "@carolineaugier/common";
import {
  CAButton,
  CACard,
  CAEmptyCard,
  CASticker,
  useToast,
} from "@carolineaugier/ui";

import { useCartStore } from "../../store/cart.store";
import CACartDiscount from "../cart-discount/CACartDiscount.vue";

const props = defineProps<{
  cart?: Cart | null;
}>();

const { mutateAsync: updateCartLines } = useMutation(
  cartMutations.updateCartLines(),
);
const { mutateAsync: removeCartLines } = useMutation(
  cartMutations.removeCartLines(),
);
const toast = useToast();
const cartStore = useCartStore();

const hasAppliedDiscount = computed(
  () => props.cart?.discountCodes.some(({ applicable }) => applicable) ?? false,
);

const isCartEmpty = computed(
  () => !props.cart || props.cart.totalQuantity === 0,
);
const checkoutLabel = computed(() =>
  cartStore.isCheckoutPending ? "Préparation du paiement…" : "Paiement",
);

async function onUpdateQuantity(lineId: string, quantity: number) {
  if (!props.cart) {
    return;
  }

  try {
    await updateCartLines({
      cartId: props.cart.id,
      lines: [
        {
          id: lineId,
          quantity,
        },
      ],
    });
  } catch (error) {
    console.error(error);
    toast.error("Impossible de mettre à jour le panier", {
      description: "Veuillez réessayer dans quelques instants.",
    });
  }
}

async function onRemove(lineId: string) {
  if (!props.cart) {
    return;
  }

  try {
    await removeCartLines({
      cartId: props.cart.id,
      lineIds: [lineId],
    });
  } catch (error) {
    console.error(error);
    toast.error("Impossible de retirer l'article du panier", {
      description: "Veuillez réessayer dans quelques instants.",
    });
  }
}

async function onSubmit() {
  await cartStore.startCheckout();
}
</script>

<template>
  <form
    class="space-y-4"
    action="#"
    @submit.prevent="onSubmit"
  >
    <div class="divide-y">
      <CACard
        v-if="isCartEmpty"
        class="grid place-items-center"
      >
        <CAEmptyCard
          class="min-h-48 xl:min-h-96"
          :icon="EmptyCartIcon"
          title="Votre panier est vide"
        />
      </CACard>

      <div
        v-else
        class="divide-y divide-dashed"
      >
        <CACartItem
          v-for="cartItem in cart?.lines.nodes ?? []"
          :key="cartItem.id"
          :item="cartItem"
          @update-quantity="onUpdateQuantity"
          @remove="onRemove"
        />
      </div>

      <div
        v-if="cart"
        class="flex justify-between py-4"
      >
        <!-- Discount -->
        <CACartDiscount :cart="cart" />

        <!-- Total -->
        <div>
          <!-- Sub-total -->
          <div
            v-if="hasAppliedDiscount"
            class="flex items-center justify-end gap-4 text-lg"
          >
            <div>Sous-total:</div>

            <div class="tabular-nums">
              {{ getPrice(cart.cost.subtotalAmount) }}
            </div>
          </div>

          <!-- Total -->
          <div
            class="flex items-center justify-end gap-4 py-8 text-2xl font-semibold"
          >
            <div>Total:</div>

            <CASticker size="lg">
              {{ getPrice(cart.cost.totalAmount) }}
            </CASticker>
          </div>
        </div>
      </div>
    </div>

    <div class="flex justify-end">
      <CAButton
        size="lg"
        :disabled="isCartEmpty || cartStore.isCheckoutPending"
        :icon-start="CheckoutIcon"
        :is-loading="cartStore.isCheckoutPending"
        >{{ checkoutLabel }}</CAButton
      >
    </div>
  </form>
</template>
