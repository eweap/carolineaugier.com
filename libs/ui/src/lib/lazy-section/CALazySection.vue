<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useIntersectionObserver } from "@vueuse/core";

const props = withDefaults(
  defineProps<{
    rootMargin?: string;
    threshold?: number;
    once?: boolean;
  }>(),
  {
    rootMargin: "200px",
    threshold: 0,
    once: true,
  },
);

const target = ref<HTMLElement | null>(null);
const visible = ref(false);

const { stop } = useIntersectionObserver(
  target,
  ([entry]: IntersectionObserverEntry[]) => {
    if (!entry?.isIntersecting) {
      return;
    }

    visible.value = true;

    if (props.once) {
      stop();
    }
  },
  {
    rootMargin: props.rootMargin,
    threshold: props.threshold,
  },
);

// Sections already in the viewport render right away instead of waiting for the observer,
// which doesn't run while a view transition is waiting for the new page.
onMounted(() => {
  const rect = target.value?.getBoundingClientRect();

  if (rect && rect.top < window.innerHeight && rect.bottom > 0) {
    visible.value = true;
  }
});
</script>

<template>
  <div ref="target">
    <slot v-if="visible" />

    <slot
      v-else
      name="placeholder"
    />
  </div>
</template>
