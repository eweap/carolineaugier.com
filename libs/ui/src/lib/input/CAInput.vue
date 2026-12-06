<script setup lang="ts" generic="T extends string | number">
import { Input } from "../shadcn/input";

withDefaults(
  defineProps<{
    id?: string;
    type?: string;
    pattern?: string;
    min?: number;
  }>(),
  {
    id: undefined,
    type: "text",
    pattern: undefined,
    min: undefined,
  },
);

const model = defineModel<T>();
</script>

<template>
  <Input
    :id="id"
    v-model="model"
    :type="type"
    :pattern="pattern"
    :min="min"
  />
</template>
