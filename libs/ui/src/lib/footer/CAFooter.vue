<script setup lang="ts">
import { MenuItem } from "@carolineaugier/api-types";

import CANavigationMenu from "../navigation-menu/CANavigationMenu.vue";

defineProps<{
  logo?: {
    url: string;
    altText?: string | null;
  } | null;
  items: MenuItem[];
}>();
</script>

<template>
  <footer class="p-8 space-y-8">
    <div class="flex justify-center">
      <CANavigationMenu
        class="font-sans text-xs"
        :items="items"
      />
    </div>
  </footer>
</template>
