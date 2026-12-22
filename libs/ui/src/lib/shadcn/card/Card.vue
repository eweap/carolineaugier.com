<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"];
    size?: "default" | "sm";
  }>(),
  {
    size: "default",
  },
);
</script>

<template>
  <div
    data-slot="card"
    :data-size="size"
    :class="
      cn(
        'border-primary bg-background text-card-foreground gap-6 overflow-hidden rounded-none border-2 py-6 text-base has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 data-[size=sm]:py-4 group/card flex flex-col',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
