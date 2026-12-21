<script setup lang="ts">
import { RouterLink } from "vue-router";

import { Product } from "@carolineaugier/api-types";
import { SHOPIFY_ROUTES, getPrice } from "@carolineaugier/common";
import {
  type ProductVariant,
  getVariantColor,
} from "@carolineaugier/products-util";

const props = defineProps<{
  product: Product;
  // Render each variant as a link to its product page (e.g. in product cards)
  asLink?: boolean;
}>();

const model = defineModel<string>();

function getVariantStyle(variant: ProductVariant) {
  const color = getVariantColor(variant);

  return color
    ? { backgroundColor: color, "--tw-ring-color": color }
    : undefined;
}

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
      <component
        :is="asLink ? RouterLink : 'button'"
        class="block size-6 rounded-full border border-transparent bg-neutral-200 hover:bg-neutral-400 hover:scale-115 cursor-pointer transition duration-100"
        :class="{
          'ring-2 ring-offset-2': !asLink && model === variant.node.id,
          'bg-neutral-600 ring-neutral-600':
            !asLink &&
            model === variant.node.id &&
            !getVariantColor(variant.node),
        }"
        :style="getVariantStyle(variant.node)"
        :type="asLink ? undefined : 'button'"
        :to="asLink ? getVariantLocation(variant.node.id) : undefined"
        :title="`${variant.node.title} - ${getPrice(variant.node.price)}`"
        @click="!asLink && (model = variant.node.id)"
      />
    </template>
  </div>
</template>
