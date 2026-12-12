<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed, provide, ref, watch } from "vue";
import { cn } from "cn";
import useEmblaCarousel from "embla-carousel-vue";

import type { CarouselApi, CarouselOptions, CarouselPlugins } from "./context";
import { carouselContextKey } from "./context";

const props = withDefaults(
  defineProps<{
    opts?: CarouselOptions;
    plugins?: CarouselPlugins;
    orientation?: "horizontal" | "vertical";
    class?: HTMLAttributes["class"];
  }>(),
  {
    orientation: "horizontal",
  },
);

const [carouselRef, carouselApi] = useEmblaCarousel(
  computed(() => ({
    ...props.opts,
    axis: props.orientation === "horizontal" ? "x" : "y",
  })),
  props.plugins ?? [],
);

const canScrollPrev = ref(false);
const canScrollNext = ref(false);

function onSelect(api: CarouselApi) {
  canScrollPrev.value = api.canScrollPrev();
  canScrollNext.value = api.canScrollNext();
}

watch(
  carouselApi,
  (api) => {
    if (!api) {
      return;
    }

    onSelect(api);
    api.on("reInit", onSelect);
    api.on("select", onSelect);
  },
  { immediate: true },
);

function scrollPrev() {
  carouselApi.value?.scrollPrev();
}

function scrollNext() {
  carouselApi.value?.scrollNext();
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    scrollPrev();
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    scrollNext();
  }
}

provide(carouselContextKey, {
  carouselRef,
  carouselApi,
  canScrollPrev,
  canScrollNext,
  orientation: computed(() => props.orientation),
  scrollPrev,
  scrollNext,
});
</script>

<template>
  <div
    data-slot="carousel"
    role="region"
    aria-roledescription="carousel"
    :class="cn('relative', props.class)"
    @keydown="onKeyDown"
  >
    <slot />
  </div>
</template>
