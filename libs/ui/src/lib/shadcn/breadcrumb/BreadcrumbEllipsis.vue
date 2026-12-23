<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";
import MoreHorizontal from "~icons/material-symbols/more-horiz";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <span
    data-slot="breadcrumb-ellipsis"
    role="presentation"
    aria-hidden="true"
    :class="cn('flex size-9 items-center justify-center', props.class)"
  >
    <slot>
      <MoreHorizontal class="size-4" />
    </slot>

    <span class="sr-only">Plus</span>
  </span>
</template>
