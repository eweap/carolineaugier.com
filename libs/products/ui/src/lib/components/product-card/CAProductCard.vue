<script setup lang="ts">
import { RouterLink } from "vue-router";

import { Product } from "@carolineaugier/api-types";
import { getPriceRange } from "@carolineaugier/common";
import { getProductImageTransitionStyle } from "@carolineaugier/products-util";
import { CAImage } from "@carolineaugier/ui";

import { useProductLocation } from "../../composables/use-product-location";
import CAProductVariants from "../product-variants/CAProductVariants.vue";

const props = defineProps<{
  product: Product;
}>();

const getProductLocation = useProductLocation();
</script>

<template>
  <div class="group grid grid-rows-subgrid row-span-4 gap-y-4">
    <RouterLink
      class="grid grid-rows-subgrid row-span-3 gap-y-4"
      :to="getProductLocation(product.handle)"
      :title="product.title"
    >
      <!-- Image -->
      <CAImage
        class="aspect-square"
        :style="getProductImageTransitionStyle(product.handle)"
        :fade-in="false"
        :src="product.featuredImage?.url"
        :alt-text="product.featuredImage?.altText ?? product.title"
      />

      <div class="grid grid-rows-subgrid row-span-2 gap-y-4">
        <!-- Title -->
        <div class="uppercase font-light leading-tight hover:underline">
          {{ product.title }}
        </div>

        <!-- Price -->
        <div class="text-sm">{{ getPriceRange(props.product.priceRange) }}</div>
      </div>
    </RouterLink>

    <!-- Variants -->
    <div
      v-if="product.variants.edges.length > 1"
      class="mx-auto w-fit"
    >
      <CAProductVariants
        :product="product"
        as-link
      />
    </div>
  </div>
</template>
