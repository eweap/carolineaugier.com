<script setup lang="ts">
import { RouterLink } from "vue-router";

import { Product } from "@carolineaugier/api-types";
import {
  type ProductVariant,
  getVariantColor,
} from "@carolineaugier/products-util";
import { CATooltip } from "@carolineaugier/ui";

import { useProductLocation } from "../../composables/use-product-location";

const props = defineProps<{
  product: Product;
  // Render each variant as a link to its product page (e.g. in product cards)
  asLink?: boolean;
}>();

const model = defineModel<string>();
const getProductLocation = useProductLocation();

function getVariantStyle(variant: ProductVariant) {
  const color = getVariantColor(variant);

  return color
    ? { backgroundColor: color, "--variant-color": color }
    : undefined;
}

function getVariantLocation(variantId: string) {
  return {
    ...getProductLocation(props.product.handle),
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
    <CATooltip
      v-for="variant in product.variants.edges"
      :key="variant.node.id"
      :content="variant.node.title"
    >
      <component
        :is="asLink ? RouterLink : 'button'"
        class="relative after:content-[''] after:absolute after:-inset-[5px] after:rounded-full after:border-2 after:border-(--variant-color) after:opacity-0 after:scale-75 after:transition-all after:duration-100 shadow-lg hover:shadow block size-6 rounded-full border border-transparent bg-border hover:bg-muted-foreground/40 hover:scale-115 cursor-pointer transition-all duration-100"
        :class="{
          'after:opacity-100 after:scale-100':
            !asLink && model === variant.node.id,
          'bg-muted-foreground [--variant-color:var(--color-muted-foreground)]':
            !asLink &&
            model === variant.node.id &&
            !getVariantColor(variant.node),
        }"
        :style="getVariantStyle(variant.node)"
        :type="asLink ? undefined : 'button'"
        :to="asLink ? getVariantLocation(variant.node.id) : undefined"
        @click="!asLink && (model = variant.node.id)"
      />
    </CATooltip>
  </div>
</template>
