<script setup lang="ts">
import type { TooltipContentProps } from "reka-ui";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../shadcn/tooltip";

withDefaults(
  defineProps<{
    content: string;
    side?: TooltipContentProps["side"];
  }>(),
  { side: "top" },
);
</script>

<template>
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger as-child>
        <slot />
      </TooltipTrigger>

      <TooltipContent :side="side">{{ content }}</TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
