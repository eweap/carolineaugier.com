<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";

import { collectionsQueries } from "@carolineaugier/api";
import { CACollectionsShowcase } from "@carolineaugier/products";
import { CALazySection } from "@carolineaugier/ui";

const { data: collections, isLoading } = useQuery(
  collectionsQueries.getCollectionsList(),
);
</script>

<template>
  <CALazySection>
    <section class="max-w-7xl mx-auto">
      <CACollectionsShowcase
        :is-loading="isLoading"
        :collections="collections"
      />
    </section>
  </CALazySection>
</template>
