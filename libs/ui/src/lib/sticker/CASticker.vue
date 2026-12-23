<script setup lang="ts">
import { type Component } from "vue";
import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "cn";

const stickerVariants = cva(
  "flex items-center bg-primary-foreground text-primary px-4 py-2 uppercase",
  {
    variants: {
      size: {
        default: "text-lg",
        lg: "text-2xl",
        xl: "text-4xl",
      },
    },
    defaultVariants: { size: "default" },
  },
);

const props = defineProps<{
  icon?: Component | null;
  size?: VariantProps<typeof stickerVariants>["size"];
  class?: string;
}>();
</script>

<template>
  <div :class="cn(stickerVariants({ size: props.size }), props.class)">
    <div class="leading-6"><slot /></div>

    <div
      v-if="icon"
      class="ml-0 max-w-0 -translate-x-2 overflow-hidden opacity-0 transition-all duration-150 ease-out group-hover:ml-2 group-hover:max-w-4 group-hover:translate-x-0 group-hover:opacity-100"
    >
      <component
        :is="icon"
        class="size-4"
      />
    </div>
  </div>
</template>
