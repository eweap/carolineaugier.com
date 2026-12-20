<script setup lang="ts">
import { RouterLink } from "vue-router";

import { Product } from "@carolineaugier/api-types";
import { SHOPIFY_ROUTES, getPrice } from "@carolineaugier/common";

const props = defineProps<{
  product: Product;
  // Render each variant as a link to its product page (e.g. in product cards)
  asLink?: boolean;
}>();

const model = defineModel<string>();

const variantClass =
  "size-6 rounded-full border border-transparent bg-neutral-200 hover:bg-neutral-400 cursor-pointer transition-colors duration-75";

function getVariantLocation(variantId: string) {
  return {
    name: SHOPIFY_ROUTES.ProductDetails.name,
    params: {
      handle: props.product.handle,
    },
    // Numeric part of the Shopify GID, e.g. "49302602023171"
    query: {
      variant: variantId.split("/").pop(),
    },
  };
}
</script>

<template>
  <div
    :class="[
      'flex flex-wrap items-center gap-2',
      asLink ? 'justify-center' : 'justify-start',
    ]"
  >
    <template
      v-for="variant in product.variants.edges"
      :key="variant.node.id"
    >
      <RouterLink
        v-if="asLink"
        :class="['block', variantClass]"
        :to="getVariantLocation(variant.node.id)"
        :title="`${variant.node.title} - ${getPrice(variant.node.price)}`"
      />

      <button
        v-else
        type="button"
        :class="[
          variantClass,
          { 'border-black bg-neutral-600': model === variant.node.id },
        ]"
        :title="`${variant.node.title} - ${getPrice(variant.node.price)}`"
        @click="model = variant.node.id"
      />
    </template>
  </div>
</template>
