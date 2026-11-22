<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { storeToRefs } from "pinia";

import { pagesQueries } from "@carolineaugier/api";
import { CACart } from "@carolineaugier/cart";
import { SHOPIFY_HANDLES, getMediaImage } from "@carolineaugier/common";
import { CAHtml, CASkeleton, CATitle } from "@carolineaugier/ui";

import { useCartStore } from "../../stores/cart.store";

const { data: page, isLoading } = useQuery(
  pagesQueries.getPageByHandle(SHOPIFY_HANDLES.pages.cart),
);

const cartStore = useCartStore();
const { cart } = storeToRefs(cartStore);

const pageImage = computed(
  () => getMediaImage(page.value?.image?.reference)?.image,
);
</script>

<template>
  <div>
    <section
      v-if="isLoading"
      class="max-w-7xl mx-auto"
    >
      <CASkeleton class="w-full h-64" />
    </section>

    <template v-else>
      <div
        v-if="page"
        class="space-y-4"
      >
        <section class="max-w-7xl mx-auto">
          <CATitle>{{ page.title }}</CATitle>
        </section>

        <!-- Image -->
        <div class="group flex items-center h-96 overflow-hidden">
          <img
            v-if="pageImage?.url"
            class="transition-transform duration-700 group-hover:scale-105"
            :src="pageImage.url"
            :alt="pageImage.altText ?? page.title"
            loading="lazy"
          />
        </div>

        <section class="max-w-7xl mx-auto">
          <div class="space-y-8">
            <CAHtml
              class="text-justify"
              :content="page.body"
            />

            <CACart :cart="cart" />
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
