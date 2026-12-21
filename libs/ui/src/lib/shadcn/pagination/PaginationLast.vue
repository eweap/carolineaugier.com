<script setup lang="ts">
import type { PaginationLastProps } from 'reka-ui'

import type { HTMLAttributes } from 'vue'
import type { ButtonVariants } from '../button'
import ChevronsRightIcon from '~icons/lucide/chevrons-right'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { PaginationLast, useForwardProps } from 'reka-ui'
import { buttonVariants } from '../button'

const props = withDefaults(defineProps<PaginationLastProps & {
  size?: ButtonVariants['size']
  class?: HTMLAttributes['class']
}>(), {
  size: 'icon',
})

const delegatedProps = reactiveOmit(props, 'class', 'size')
const forwarded = useForwardProps(delegatedProps)
</script>

<template>
  <PaginationLast
    data-slot="pagination-last"
    :class="cn(buttonVariants({ variant: 'ghost', size }), '', props.class)"
    v-bind="forwarded"
  >
    <slot>
      <span class="sr-only">Dernière</span>

      <ChevronsRightIcon data-icon="inline-end" />
    </slot>
  </PaginationLast>
</template>
