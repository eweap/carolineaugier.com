<script setup lang="ts">
import { ImgHTMLAttributes } from "vue";
import BrokenImageIcon from "~icons/material-symbols/broken-image-outline";

withDefaults(
  defineProps<{
    src?: string;
    altText?: string;
    loading?: ImgHTMLAttributes["loading"];
  }>(),
  {
    src: undefined,
    altText: undefined,
    loading: "lazy",
  },
);
</script>

<template>
  <div
    class="group flex items-center justify-center overflow-hidden"
    :class="{
      'w-full': !src,
    }"
  >
    <img
      v-if="src"
      class="h-full object-cover transition-transform duration-700 group-hover:scale-105"
      :src="src"
      :alt="altText"
      :loading="loading"
    />

    <div
      v-else
      class="flex aspect-square h-full w-full items-center justify-center bg-neutral-100"
    >
      <BrokenImageIcon
        class="size-1/4 text-neutral-400"
        aria-hidden="true"
      />
    </div>
  </div>
</template>
