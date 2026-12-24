<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useDebounceFn } from "@vueuse/core";
import DeleteIcon from "~icons/material-symbols/delete-outline";

import type { CartItem } from "@carolineaugier/cart-types";
import { getCartItemColor, getCartItemImage } from "@carolineaugier/cart-util";
import {
  SHOPIFY_ROUTES,
  getCompareAtTotal,
  getPrice,
} from "@carolineaugier/common";
import { CAButton, CAImage, CAQuantityPicker } from "@carolineaugier/ui";

const props = defineProps<{
  item: CartItem;
}>();

const emit = defineEmits<{
  updateQuantity: [lineId: string, quantity: number];
  remove: [lineId: string];
}>();

const compareAtTotal = computed(() =>
  getCompareAtTotal(
    props.item.cost.compareAtAmountPerQuantity,
    props.item.quantity,
    props.item.cost.totalAmount,
  ),
);

const QUANTITY_DEBOUNCE_MS = 500;

// Local value so rapid clicks accumulate instead of waiting for each server response.
const localQuantity = ref(props.item.quantity);
let hasPendingChange = false;

watch(
  () => props.item.quantity,
  (newQuantity) => {
    if (!hasPendingChange) {
      localQuantity.value = newQuantity;
    }
  },
);

const emitQuantity = useDebounceFn((quantity: number) => {
  hasPendingChange = false;

  if (quantity !== props.item.quantity) {
    emit("updateQuantity", props.item.id, quantity);
  }
}, QUANTITY_DEBOUNCE_MS);

function onUpdateQuantity(quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return;
  }

  localQuantity.value = quantity;
  hasPendingChange = true;
  emitQuantity(quantity);
}

// La page produit attend l'id numérique de la variante (fin du GID Shopify) dans `?variant=`.
const productQuery = computed(() => ({
  variant: props.item.merchandise.id.split("/").pop(),
}));

const image = computed(() => getCartItemImage(props.item));

function onRemove() {
  emit("remove", props.item.id);
}
</script>

<template>
  <div
    class="grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_auto_auto] items-center gap-4 md:gap-8 py-4"
  >
    <!-- Image -->
    <RouterLink
      :to="{
        name: SHOPIFY_ROUTES.ProductDetails.name,
        params: {
          handle: item.merchandise.product.handle,
        },
        query: productQuery,
      }"
    >
      <CAImage
        class="size-20 md:size-24"
        :src="image?.url"
        :alt-text="image?.altText ?? item.merchandise.product.title"
        :animate="false"
      />
    </RouterLink>

    <!-- Title & color -->
    <div class="flex flex-col justify-center gap-1">
      <RouterLink
        class="hover:underline"
        :to="{
          name: SHOPIFY_ROUTES.ProductDetails.name,
          params: {
            handle: item.merchandise.product.handle,
          },
          query: productQuery,
        }"
      >
        {{ item.merchandise.product.title }}
      </RouterLink>

      <p
        v-if="getCartItemColor(item)"
        class="space-x-1 text-muted-foreground text-sm"
      >
        <span>Couleur:</span>

        <span>{{ getCartItemColor(item) }}</span>
      </p>
    </div>

    <!-- Quantity -->
    <div class="col-span-2 flex items-center justify-start gap-2 md:col-span-1">
      <CAQuantityPicker
        class="w-40"
        :model-value="localQuantity"
        @update:model-value="onUpdateQuantity"
      />

      <CAButton
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Supprimer l'article"
        :icon-start="DeleteIcon"
        @click="onRemove"
      />
    </div>

    <!-- Price -->
    <div
      class="col-span-2 text-right text-lg tabular-nums md:col-span-1 md:w-32"
    >
      <s
        v-if="compareAtTotal"
        class="block text-sm text-muted-foreground"
        aria-label="Prix avant réduction"
        >{{ compareAtTotal }}</s
      >

      <span>{{ getPrice(item.cost.totalAmount) }}</span>
    </div>
  </div>
</template>
