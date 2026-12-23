<script setup lang="ts">
import { computed, ref } from "vue";
import { useMutation } from "@tanstack/vue-query";
import RemoveIcon from "~icons/material-symbols/close";

import { cartMutations } from "@carolineaugier/cart-data-access";
import type { Cart } from "@carolineaugier/cart-types";
import { CAButton, CAInput, CASticker, useToast } from "@carolineaugier/ui";

const props = defineProps<{
  cart: Cart;
}>();

const { mutateAsync: updateCartDiscountCodes, isPending } = useMutation(
  cartMutations.updateCartDiscountCodes(),
);
const toast = useToast();

const discountCode = ref("");
const appliedDiscountCodes = computed(() =>
  props.cart.discountCodes.filter(({ applicable }) => applicable),
);

async function updateDiscountCodes(discountCodes: string[]) {
  try {
    return await updateCartDiscountCodes({
      cartId: props.cart.id,
      discountCodes,
    });
  } catch (error) {
    console.error(error);
    toast.error("Impossible de mettre à jour le code de réduction", {
      description: "Veuillez réessayer dans quelques instants.",
    });

    return undefined;
  }
}

async function onApply() {
  const code = discountCode.value.trim();

  if (!code) {
    return;
  }

  const existingCodes = props.cart.discountCodes.map((item) => item.code);
  const cart = await updateDiscountCodes([
    ...new Set([...existingCodes, code]),
  ]);

  if (!cart) {
    return;
  }

  if (cart.discountCodes.find((item) => item.code === code)?.applicable) {
    discountCode.value = "";
    return;
  }

  // Un code invalide n'est pas une erreur API : on le retire du panier
  await updateDiscountCodes(
    cart.discountCodes
      .filter((item) => item.applicable)
      .map((item) => item.code),
  );
  toast.error("Code de réduction invalide", {
    description: "Ce code n'existe pas ou ne s'applique pas à votre panier.",
  });
}

async function onRemove(code: string) {
  await updateDiscountCodes(
    props.cart.discountCodes
      .map((item) => item.code)
      .filter((item) => item !== code),
  );
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center gap-2">
      <CAInput
        v-model="discountCode"
        aria-label="Code de réduction"
        placeholder="Code de réduction"
        @keydown.enter.prevent="onApply"
      />

      <CAButton
        type="button"
        :disabled="!discountCode.trim() || isPending"
        :is-loading="isPending"
        @click="onApply"
        >Appliquer</CAButton
      >
    </div>

    <ul
      v-if="appliedDiscountCodes.length"
      class="flex flex-wrap gap-2"
    >
      <li
        v-for="item in appliedDiscountCodes"
        :key="item.code"
      >
        <CASticker>
          <div class="space-x-1">
            <span>{{ item.code }}</span>

            <CAButton
              :icon-start="RemoveIcon"
              size="icon-xs"
              variant="ghost"
              :aria-label="`Retirer le code ${item.code}`"
              :disabled="isPending"
              @click="onRemove(item.code)"
            />
          </div>
        </CASticker>
      </li>
    </ul>
  </div>
</template>
