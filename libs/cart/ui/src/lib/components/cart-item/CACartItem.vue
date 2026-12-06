<script setup lang="ts">
import DeleteIcon from "~icons/material-symbols/delete-outline";

import type { CartItem } from "@carolineaugier/cart-types";
import { SHOPIFY_ROUTES, getPrice } from "@carolineaugier/common";
import { CAProductImage } from "@carolineaugier/products-ui";
import { CAButton, CAQuantityPicker } from "@carolineaugier/ui";

const props = defineProps<{
  item: CartItem;
}>();

const emit = defineEmits<{
  updateQuantity: [lineId: string, quantity: number];
  remove: [lineId: string];
}>();

function onUpdateQuantity(quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return;
  }

  emit("updateQuantity", props.item.id, quantity);
}

function onRemove() {
  emit("remove", props.item.id);
}
</script>

<template>
  <div class="grid grid-cols-[auto_1fr_auto_auto] items-center gap-8 py-4">
    <!-- Image -->
    <RouterLink
      :to="{
        name: SHOPIFY_ROUTES.ProductDetails.name,
        params: {
          handle: item.merchandise.product.handle,
        },
      }"
    >
      <CAProductImage
        class="size-24"
        :product="item.merchandise.product"
      />
    </RouterLink>

    <!-- Title -->
    <div class="flex items-center">
      <RouterLink
        class="hover:underline"
        :to="{
          name: SHOPIFY_ROUTES.ProductDetails.name,
          params: {
            handle: item.merchandise.product.handle,
          },
        }"
      >
        {{ item.merchandise.product.title }}
      </RouterLink>
    </div>

    <!-- Quantity -->
    <div class="flex shrink-0 items-center gap-2">
      <CAQuantityPicker
        class="w-48"
        :model-value="item.quantity"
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
    <div class="w-32 text-right text-lg">
      {{ getPrice(item.cost.totalAmount) }}
    </div>
  </div>
</template>
