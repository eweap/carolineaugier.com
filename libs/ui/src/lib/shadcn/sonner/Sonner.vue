<script setup lang="ts">
import { cn } from "cn";
import type { ToasterProps } from "vue-sonner";
import { Toaster as Sonner } from "vue-sonner";
import "vue-sonner/style.css";
import CircleCheckIcon from "~icons/material-symbols/check-circle-outline";
import InfoIcon from "~icons/material-symbols/info-outline";
import Loader2Icon from "~icons/material-symbols/progress-activity";
import OctagonXIcon from "~icons/material-symbols/error-outline";
import TriangleAlertIcon from "~icons/material-symbols/warning-outline";
import XIcon from "~icons/material-symbols/close";

const props = withDefaults(defineProps<ToasterProps>(), {
  position: "bottom-center",
});
</script>

<template>
  <Sonner
    :class="cn('toaster group', props.class)"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': 'var(--radius)',
    }"
    v-bind="props"
  >
    <template #success-icon>
      <CircleCheckIcon class="size-4" />
    </template>

    <template #info-icon>
      <InfoIcon class="size-4" />
    </template>

    <template #warning-icon>
      <TriangleAlertIcon class="size-4" />
    </template>

    <template #error-icon>
      <OctagonXIcon class="size-4" />
    </template>

    <template #loading-icon>
      <Loader2Icon class="size-4 animate-spin" />
    </template>

    <template #close-icon>
      <XIcon class="size-4" />
    </template>
  </Sonner>
</template>
