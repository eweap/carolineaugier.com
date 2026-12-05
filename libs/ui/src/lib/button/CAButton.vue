<script setup lang="ts">
import { type Component, computed } from "vue";

const props = withDefaults(
  defineProps<{
    variant?: "primary" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
    iconStart?: Component;
    iconEnd?: Component;
  }>(),
  {
    variant: "primary",
    size: "md",
    iconStart: undefined,
    iconEnd: undefined,
  },
);

const iconSizeClass = computed(() => ({
  "size-5": props.size === "sm",
  "size-6": props.size === "md",
  "size-7": props.size === "lg",
}));
</script>

<template>
  <button
    class="button"
    :class="{
      'button--primary': variant === 'primary',
      'button--outline': variant === 'outline',
      'button--ghost': variant === 'ghost',
      'button--sm': size === 'sm',
      'button--md': size === 'md',
      'button--lg': size === 'lg',
      'button--icon-only': !$slots.default && (iconStart || iconEnd),
    }"
  >
    <component
      :is="iconStart"
      v-if="iconStart"
      :class="iconSizeClass"
    />

    <span v-if="$slots.default"><slot /></span>

    <component
      :is="iconEnd"
      v-if="iconEnd"
      :class="iconSizeClass"
    />
  </button>
</template>

<style scoped>
@reference 'tailwindcss';

.button {
  @apply appearance-none outline-none;
  @apply flex items-center justify-center gap-2;
  @apply uppercase font-semibold  focus-visible:underline underline-offset-4;
  @apply cursor-pointer;
  @apply transition-colors duration-150;
}

.button--sm {
  @apply py-0 px-2;
  @apply text-sm;
}
.button--md {
  @apply py-1 px-4;
  @apply text-base;
}
.button--lg {
  @apply py-4 px-8;
  @apply text-lg;
}

.button--icon-only.button--sm {
  @apply px-0;
}
.button--icon-only.button--md {
  @apply px-1;
}
.button--icon-only.button--lg {
  @apply px-4;
}

.button--primary {
  @apply border-2 border-black active:border-neutral-200;
  @apply bg-black hover:bg-white;
  @apply text-white hover:text-black active:text-neutral-700 focus-visible:underline;
}

.button--outline {
  @apply border-2 border-black active:border-neutral-700;
  @apply bg-white hover:bg-black active:bg-neutral-700;
  @apply text-black hover:text-white;
}

.button--ghost {
  @apply border-2 border-transparent;
  @apply bg-transparent;
  @apply text-black hover:underline;
}
</style>
