<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";
import LoaderIcon from "~icons/lucide/loader-circle";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <LoaderIcon
    role="status"
    aria-label="Chargement en cours"
    :class="cn('size-4 animate-spin', props.class)"
  />
</template>
