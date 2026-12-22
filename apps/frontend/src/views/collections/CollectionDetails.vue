<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";

import { collectionsQueries } from "@carolineaugier/api";
import { CAProductsList } from "@carolineaugier/products";
import {
  CAImage,
  CALazySection,
  CASkeleton,
  CATitle,
} from "@carolineaugier/ui";

const props = defineProps<{
  handle: string;
}>();

const { data: collectionDetails, isLoading } = useQuery(
  collectionsQueries.getCollectionDetails(() => props.handle),
);

const products = computed(
  () => collectionDetails.value?.products.edges.map((e) => e.node) ?? [],
);
</script>

<template>
  <CALazySection>
    <CASkeleton v-if="isLoading" />

    <div v-else>
      <div
        v-if="collectionDetails"
        class="space-y-8"
      >
        <header class="space-y-4">
          <section class="max-w-7xl mx-auto">
            <!-- Title -->
            <CATitle>{{ collectionDetails.title }}</CATitle>

            <!-- Description -->
            <p v-if="collectionDetails.description">
              {{ collectionDetails.description }}
            </p>
          </section>

          <!-- Image -->
          <CAImage
            v-if="collectionDetails.image?.url"
            class="h-96"
            :src="collectionDetails.image?.url"
            :alt-text="
              collectionDetails.image?.altText ?? collectionDetails.title
            "
            :animate="false"
          />
        </header>

        <!-- Products -->
        <section class="max-w-7xl mx-auto">
          <CAProductsList :products="products" />
        </section>
      </div>
    </div>
  </CALazySection>
</template>
