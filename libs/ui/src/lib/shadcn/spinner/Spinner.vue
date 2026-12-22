<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";
import LoaderIcon from "~icons/material-symbols/progress-activity";

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"];
    size?: number;
  }>(),
  { size: 4 },
);
</script>

<template>
  <LoaderIcon
    role="status"
    aria-label="Chargement en cours"
    :style="{
      width: `calc(var(--spacing) * ${props.size})`,
      height: `calc(var(--spacing) * ${props.size})`,
    }"
    :class="cn('animate-spin', props.class)"
  />
</template>
