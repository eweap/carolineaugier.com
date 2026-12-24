<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { Product } from "@carolineaugier/api-types";
import { getProductDiscount } from "@carolineaugier/common";
import { getProductImageTransitionStyle } from "@carolineaugier/products-util";
import { CAImage, CASticker } from "@carolineaugier/ui";

import { useProductLocation } from "../../composables/use-product-location";
import CAProductCardPrice from "../product-card-price/CAProductCardPrice.vue";
import CAProductVariants from "../product-variants/CAProductVariants.vue";

const props = defineProps<{
  product: Product;
}>();

const discount = computed(() => getProductDiscount(props.product));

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
      <div class="relative">
        <CAImage
          class="aspect-square"
          :style="getProductImageTransitionStyle(product.handle)"
          :fade-in="false"
          :src="product.featuredImage?.url"
          :alt-text="product.featuredImage?.altText ?? product.title"
        />

        <CASticker
          v-if="discount"
          class="tabular-nums absolute left-0 top-0"
          >{{ discount.isUniform ? "" : "Jusqu'à " }}-{{
            discount.percentage
          }}%</CASticker
        >
      </div>

      <div class="grid grid-rows-subgrid row-span-2 gap-y-4">
        <!-- Title -->
        <div class="uppercase font-light leading-tight hover:underline">
          {{ product.title }}
        </div>

        <!-- Price -->
        <CAProductCardPrice :product="product" />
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
