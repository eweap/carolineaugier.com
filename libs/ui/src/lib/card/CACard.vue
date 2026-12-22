<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../shadcn/card";

defineProps<{
  title?: string;
  description?: string;
}>();
</script>

<template>
  <Card>
    <CardHeader
      v-if="title || description || $slots.title || $slots.description"
    >
      <CardTitle v-if="title || $slots.title">
        <slot name="title">{{ title }}</slot>
      </CardTitle>

      <CardDescription v-if="description || $slots.description">
        <slot name="description">{{ description }}</slot>
      </CardDescription>
    </CardHeader>

    <CardContent v-if="$slots.default">
      <slot />
    </CardContent>
  </Card>
</template>
