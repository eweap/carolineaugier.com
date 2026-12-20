<script setup lang="ts">
import { type Component } from "vue";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../shadcn/empty";

defineProps<{
  icon: Component;
  title: string;
}>();
</script>

<template>
  <Empty>
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <component :is="icon" />
      </EmptyMedia>

      <EmptyTitle>{{ title }}</EmptyTitle>

      <EmptyDescription v-if="$slots.default">
        <slot />
      </EmptyDescription>
    </EmptyHeader>
  </Empty>
</template>
