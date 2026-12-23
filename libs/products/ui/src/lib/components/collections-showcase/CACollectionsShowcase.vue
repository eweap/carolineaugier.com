<script setup lang="ts">
import { RouterLink } from "vue-router";
import MoreIcon from "~icons/material-symbols/arrow-forward-ios";
import CollectionIcon from "~icons/material-symbols/stack";

import { Collection } from "@carolineaugier/api-types";
import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import {
  CAButton,
  CAEmptyCard,
  CAHtml,
  CAImage,
  CASkeleton,
  CATitle,
} from "@carolineaugier/ui";

defineProps<{
  isLoading: boolean;
  collections?: Collection[] | null;
}>();

function getRoute(handle: string) {
  return {
    name: SHOPIFY_ROUTES.CollectionDetails.name,
    params: { handle },
  };
}
</script>

<template>
  <div class="space-y-4">
    <CATitle>Collections</CATitle>

    <CASkeleton
      v-if="isLoading"
      class="w-full h-64"
    />

    <div v-else>
      <div
        v-if="(collections ?? []).length"
        class="space-y-8"
      >
        <article
          v-for="(collection, index) in collections"
          :key="collection.id"
          class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
        >
          <RouterLink
            :to="getRoute(collection.handle)"
            class="block"
            :class="{ 'md:order-2': index % 2 === 1 }"
            :aria-label="collection.title"
          >
            <CAImage
              class="aspect-square"
              :src="collection.image?.url"
              :alt-text="collection.image?.altText ?? collection.title"
            />
          </RouterLink>

          <div
            class="space-y-8"
            :class="{ 'md:order-1': index % 2 === 1 }"
          >
            <CATitle heading="h2">{{ collection.title }}</CATitle>

            <CAHtml
              v-if="collection.descriptionHtml"
              :content="collection.descriptionHtml"
            />

            <CAButton
              variant="outline"
              :as="RouterLink"
              :to="getRoute(collection.handle)"
              :icon-end="MoreIcon"
              >Découvrir la collection</CAButton
            >
          </div>
        </article>
      </div>

      <CAEmptyCard
        v-else
        :icon="CollectionIcon"
        title="Aucune collection"
      />
    </div>
  </div>
</template>
