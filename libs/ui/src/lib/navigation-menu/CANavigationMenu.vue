<script setup lang="ts">
import { MenuItem } from "@carolineaugier/api-types";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../shadcn/navigation-menu";

defineProps<{
  items: MenuItem[];
}>();
</script>

<template>
  <NavigationMenu :viewport="false">
    <NavigationMenuList class="flex-wrap gap-8">
      <NavigationMenuItem
        v-for="(link, index) in items"
        :key="index"
      >
        <NavigationMenuTrigger
          v-if="link.items.length"
          class="nav-item"
        >
          {{ link.title }}
        </NavigationMenuTrigger>

        <NavigationMenuLink
          v-else
          as-child
          class="nav-item"
        >
          <RouterLink :to="link.url ?? '#'">
            {{ link.title }}
          </RouterLink>
        </NavigationMenuLink>

        <NavigationMenuContent v-if="link.items.length">
          <ul class="grid w-48 gap-1">
            <li
              v-for="(child, childIndex) in link.items"
              :key="childIndex"
            >
              <NavigationMenuLink as-child>
                <RouterLink :to="child.url ?? '#'">
                  {{ child.title }}
                </RouterLink>
              </NavigationMenuLink>
            </li>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</template>

<style scoped>
@reference "../../../../../css/theme";

:deep(.nav-item) {
  @apply relative outline-none;
  @apply h-auto p-0 rounded-none bg-transparent text-[length:inherit];
  @apply hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent;
  @apply uppercase font-medium transition-colors duration-300;
}

:deep(.nav-item).router-link-exact-active {
  @apply font-bold;
}

/* After */
:deep(.nav-item)::after {
  content: "";
  @apply absolute -bottom-1 left-0;
  @apply w-full h-px;
  @apply bg-primary;
  @apply opacity-0 duration-300;
}

:deep(.nav-item):hover::after,
:deep(.nav-item):focus::after {
  @apply opacity-100;
  transform: translate3d(0, 0.2em, 0);
}

:deep(.nav-item)::after {
  @apply opacity-100;
  transform: scale(0);
  transform-origin: center;
}

:deep(.nav-item):hover::after,
:deep(.nav-item):focus::after {
  transform: scale(1);
}
</style>
