<script setup lang="ts">
import { useRouterLinks } from "./use-router-links";

defineProps<{
  content?: string | null;
}>();

const { onClick } = useRouterLinks();
</script>

<template>
  <div
    class="typeset"
    @click="onClick"
    v-html="content"
  />
</template>
