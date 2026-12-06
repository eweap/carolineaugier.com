<script setup lang="ts">
import { useDark } from "@vueuse/core";

useDark({ initialValue: "light" });
</script>

<template>
  <router-view />
</template>
