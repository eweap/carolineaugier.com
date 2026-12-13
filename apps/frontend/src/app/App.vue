<script setup lang="ts">
import { useDark } from "@vueuse/core";

import { CAToaster } from "@carolineaugier/ui";

useDark({ initialValue: "light" });
</script>

<template>
  <router-view />

  <CAToaster rich-colors />
</template>
