<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import { storeToRefs } from "pinia";

import { CAAddToCart, useCartStore } from "@carolineaugier/cart";
import {
  CAProductGallery,
  CAProductVariants,
  productsQueries,
  useProductVariants,
} from "@carolineaugier/products";
import { CAHtml, CALazySection, CASkeleton, CATitle } from "@carolineaugier/ui";

const props = defineProps<{
  handle: string;
}>();

const { data: productDetails, isLoading } = useQuery(
  productsQueries.getProductDetails(props.handle),
);

const cartStore = useCartStore();
const { addToCartErrorMessage, isAddToCartPending } = storeToRefs(cartStore);

const { selectedVariantId, selectedVariant, hasMultipleVariants } =
  useProductVariants(productDetails);

async function onAddToCart(quantity: number) {
  if (!selectedVariantId.value) {
    return;
  }

  await cartStore.addToCart(selectedVariantId.value, quantity);
}
</script>

<template>
  <CALazySection>
    <CASkeleton v-if="isLoading" />

    <div v-else>
      <div
        v-if="productDetails"
        class="space-y-4"
      >
        <section class="max-w-7xl mx-auto">
          <div class="grid md:grid-cols-2 gap-8">
            <CAProductGallery :product="productDetails" />

            <!-- Informations -->
            <div class="space-y-8">
              <!-- Title -->
              <CATitle>{{ productDetails.title }}</CATitle>

              <hr />

              <!-- Variants -->
              <div
                v-if="hasMultipleVariants"
                class="space-y-2"
              >
                <CATitle heading="h2">
                  <span>Variantes:</span>

                  <span class="text-foreground">{{
                    selectedVariant?.title
                  }}</span>
                </CATitle>

                <CAProductVariants
                  v-model="selectedVariantId"
                  :product="productDetails"
                />
              </div>

              <!-- Description -->
              <div class="space-y-2">
                <CATitle heading="h2">Description:</CATitle>

                <CAHtml
                  v-if="productDetails.descriptionHtml"
                  :content="productDetails.descriptionHtml"
                />
              </div>

              <!-- Add to cart -->
              <div class="space-y-2">
                <CAAddToCart
                  :disabled="!selectedVariantId"
                  :is-pending="isAddToCartPending"
                  @submit="onAddToCart"
                />

                <p
                  v-if="addToCartErrorMessage"
                  class="text-sm text-red-600"
                >
                  {{ addToCartErrorMessage }}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </CALazySection>
</template>
