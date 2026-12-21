<script setup lang="ts">
import { ImgHTMLAttributes, ref, watch } from "vue";
import Skeleton from "../shadcn/skeleton/Skeleton.vue";
import BrokenImageIcon from "~icons/material-symbols/broken-image-outline";

const props = withDefaults(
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

const loaded = ref(false);
watch(
  () => props.src,
  () => (loaded.value = false),
);
</script>

<template>
  <div
    class="relative flex items-center justify-center overflow-hidden"
    :class="{
      group: animate,
      'w-full': !src,
    }"
  >
    <Skeleton
      v-if="src && !loaded"
      class="absolute inset-0 size-full"
    />

    <img
      v-if="src"
      class="size-full object-cover transition-[transform,opacity] duration-700"
      :class="{
        'group-hover:scale-105': animate,
        'opacity-0': !loaded,
      }"
      :src="src"
      :alt="altText"
      :loading="loading"
      @load="loaded = true"
      @error="loaded = true"
    />

    <div
      v-else
      class="flex aspect-square h-full w-full items-center justify-center bg-muted"
    >
      <BrokenImageIcon
        class="size-1/4 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  </div>
</template>
