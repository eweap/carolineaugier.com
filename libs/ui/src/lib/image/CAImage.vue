<script setup lang="ts">
import { ImgHTMLAttributes } from "vue";
import BrokenImageIcon from "~icons/material-symbols/broken-image-outline";

withDefaults(
  defineProps<{
    src?: string;
    altText?: string;
    loading?: ImgHTMLAttributes["loading"];
    animate?: boolean;
  }>(),
  {
    src: undefined,
    altText: undefined,
    loading: "lazy",
    animate: true,
  },
);
</script>

<template>
  <div
    class="flex items-center justify-center overflow-hidden"
    :class="{
      group: animate,
      'w-full': !src,
    }"
  >
    <img
      v-if="src"
      class="size-full object-cover transition-transform duration-700"
      :class="{
        'group-hover:scale-105': animate,
      }"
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
