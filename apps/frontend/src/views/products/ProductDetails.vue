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
import {
  CABreadcrumb,
  CAHtml,
  CALazySection,
  CASticker,
  CATitle,
} from "@carolineaugier/ui";

import { useBreadcrumb } from "../../router/breadcrumb";
import ProductDetailsSkeleton from "./ProductDetailsSkeleton.vue";

const props = defineProps<{
  handle: string;
}>();

const { data: productDetails, isLoading } = useQuery(
  productsQueries.getProductDetails(() => props.handle),
);

const cartStore = useCartStore();
const { addToCartErrorMessage, isAddToCartPending } = storeToRefs(cartStore);

const { selectedVariantId, selectedVariant, hasMultipleVariants } =
  useProductVariants(productDetails);

const breadcrumbItems = useBreadcrumb();

async function onAddToCart(quantity: number) {
  if (!selectedVariantId.value) {
    return;
  }

  await cartStore.addToCart(selectedVariantId.value, quantity);
}
</script>

<template>
  <CALazySection>
    <ProductDetailsSkeleton v-if="isLoading" />

    <template v-else>
      <div
        v-if="productDetails"
        class="space-y-4"
      >
        <section class="max-w-7xl mx-auto space-y-8">
          <CABreadcrumb :items="breadcrumbItems" />

          <div class="grid md:grid-cols-2 gap-16">
            <CAProductGallery
              :product="productDetails"
              :variant-image="selectedVariant?.image"
            />

            <!-- Informations -->
            <div class="space-y-8">
              <header>
                <!-- Title -->
                <CATitle :prefix="false">{{ productDetails.title }}</CATitle>
              </header>

              <hr />

              <!-- Variants -->
              <div
                v-if="hasMultipleVariants"
                class="space-y-4"
              >
                <CATitle heading="h2">
                  <div class="flex items-center gap-2">
                    <span>Variantes:</span>

                    <CASticker class="text-foreground">{{
                      selectedVariant?.title
                    }}</CASticker>
                  </div>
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
    </template>
  </CALazySection>
</template>
