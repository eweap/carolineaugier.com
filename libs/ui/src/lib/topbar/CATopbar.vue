<script setup lang="ts">
import { Cart, MenuItem } from "@carolineaugier/api-types";
import { SHOPIFY_ROUTES } from "@carolineaugier/common";

import CANavigationMenu from "../navigation-menu/CANavigationMenu.vue";
import { Skeleton } from "../shadcn/skeleton";

defineProps<{
  logo?: {
    url: string;
    altText?: string | null;
  } | null;
  items?: MenuItem[];
  cart?: Cart;
}>();
</script>

<template>
  <div
    class="p-8 grid grid-cols-[auto_1fr_auto] items-center gap-8 text-primary"
  >
    <!-- Logo -->
    <div class="shrink-0 z-10">
      <RouterLink
        :to="{
          name: SHOPIFY_ROUTES.Home.name,
        }"
      >
        <figure v-if="logo">
          <span
            role="img"
            :aria-label="logo.altText ?? undefined"
            class="block h-12 aspect-4/1 mx-auto lg:mx-0 bg-primary"
            :style="{
              maskImage: `url(${logo.url})`,
              maskRepeat: 'no-repeat',
              maskSize: 'contain',
              maskPosition: 'center',
            }"
          />
        </figure>

        <Skeleton
          v-else
          class="max-w-full w-96 h-12"
        />
      </RouterLink>
    </div>

    <!-- Menu  -->
    <div class="relative lg:-left-32 grow flex justify-center">
      <CANavigationMenu
        v-if="items"
        class="text-lg"
        :items="items"
      />

      <Skeleton
        v-else
        class="max-w-full w-96 h-8"
      />
    </div>

    <!-- Actions -->
    <div>
      <slot name="actions" />
    </div>
  </div>
</template>
