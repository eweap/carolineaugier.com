<script setup lang="ts">
import { RouterLink } from "vue-router";

import { Product } from "@carolineaugier/api-types";
import {
  getVariantColor,
  getVariantLabel,
  getVariantStyle,
} from "@carolineaugier/products-util";
import { CATooltip } from "@carolineaugier/ui";

import { useProductLocation } from "../../composables/use-product-location";

defineProps<{
  product: Product;
  // Render each variant as a link to its product page (e.g. in product cards)
  asLink?: boolean;
}>();

const model = defineModel<string>();
const getProductLocation = useProductLocation();
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-2"
    :class="[asLink ? 'justify-center' : 'justify-start']"
  >
    <CATooltip
      v-for="variant in product.variants.edges"
      :key="variant.node.id"
      :content="getVariantLabel(variant.node)"
    >
      <component
        :is="asLink ? RouterLink : 'button'"
        class="relative after:content-[''] after:absolute after:-inset-1.25 after:rounded-full after:border-2 after:border-(--variant-color) after:opacity-0 after:scale-75 after:transition-all after:duration-100 shadow-lg hover:shadow block size-6 rounded-full border border-transparent bg-border hover:bg-muted-foreground/40 hover:scale-115 cursor-pointer transition-all duration-100"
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
        :to="
          asLink
            ? getProductLocation(product.handle, variant.node.id)
            : undefined
        "
        @click="!asLink && (model = variant.node.id)"
      />
    </CATooltip>
  </div>
</template>
