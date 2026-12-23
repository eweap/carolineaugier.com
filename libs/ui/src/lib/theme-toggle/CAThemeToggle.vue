<script setup lang="ts">
import { useDark, useToggle } from "@vueuse/core";
import DarkIcon from "~icons/material-symbols/dark-mode-outline";
import LightIcon from "~icons/material-symbols/light-mode-outline";

import CAButton from "../button/CAButton.vue";

const isDark = useDark();
const toggleDark = useToggle(isDark);
</script>

<template>
  <CAButton
    size="icon"
    :icon-start="isDark ? LightIcon : DarkIcon"
    :aria-label="isDark ? 'Passer en mode clair' : 'Passer en mode sombre'"
    @click="toggleDark()"
  />
</template>
