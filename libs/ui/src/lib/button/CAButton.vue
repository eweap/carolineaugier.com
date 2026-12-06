<script setup lang="ts">
import type { Component } from "vue";

import { Button, type ButtonVariants } from "../shadcn/button";

defineProps<{
  variant?: ButtonVariants["variant"];
  size?: ButtonVariants["size"];
  iconStart?: Component;
  iconEnd?: Component;
}>();

// Icon size follows the button size; other sizes keep the shadcn default icon size
const iconSizeClass: Partial<
  Record<NonNullable<ButtonVariants["size"]>, string>
> = {
  sm: "size-5",
  "icon-sm": "size-5",
  default: "size-6",
  icon: "size-6",
  lg: "size-7",
  "icon-lg": "size-7",
};
</script>

<template>
  <Button
    :variant="variant"
    :size="size"
  >
    <component
      :is="iconStart"
      v-if="iconStart"
      :class="iconSizeClass[size ?? 'default']"
    />

    <span v-if="$slots.default"><slot /></span>

    <component
      :is="iconEnd"
      v-if="iconEnd"
      :class="iconSizeClass[size ?? 'default']"
    />
  </Button>
</template>
