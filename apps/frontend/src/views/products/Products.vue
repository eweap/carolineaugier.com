<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from "vue";
import { useIntersectionObserver } from "@vueuse/core";
import { useInfiniteQuery } from "@tanstack/vue-query";

import { CAProductsList, productsQueries } from "@carolineaugier/products";
import { CALazySection, CALoader, CATitle } from "@carolineaugier/ui";

const PAGE_SIZE = 24;

const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
  useInfiniteQuery(productsQueries.getProductsInfiniteList(PAGE_SIZE));

const products = computed(() =>
  data.value?.pages.flatMap((page) => page.products),
);

// Loads the next products when the sentinel below the list becomes visible
const sentinel = useTemplateRef("sentinel");
const isSentinelVisible = ref(false);

useIntersectionObserver(
  sentinel,
  ([entry]) => {
    isSentinelVisible.value = entry?.isIntersecting ?? false;
  },
  { rootMargin: "400px" },
);

// Also covers the case where the loaded products do not fill the screen
watch(
  [isSentinelVisible, hasNextPage, isFetchingNextPage],
  ([visible, hasNext, fetching]) => {
    if (visible && hasNext && !fetching) {
      fetchNextPage();
    }
  },
);
</script>

<template>
  <CALazySection class="space-y-8">
    <section class="max-w-7xl mx-auto">
      <!-- Title -->
      <CATitle>Les produits</CATitle>
    </section>

    <!-- Products -->
    <section class="max-w-7xl mx-auto">
      <CAProductsList
        :is-loading="isLoading"
        :products="products"
      />

      <div
        ref="sentinel"
        class="flex justify-center h-8"
      >
        <CALoader
          v-if="isFetchingNextPage"
          :size="8"
        />
      </div>
    </section>
  </CALazySection>
</template>
