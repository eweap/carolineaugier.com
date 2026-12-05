import type { Meta, StoryObj } from "@storybook/vue3-vite";

import SendIcon from "~icons/material-symbols/send-outline";
import UserIcon from "~icons/material-symbols/person-outline";
import CAButton from "./CAButton.vue";

const meta = {
  component: CAButton,
  title: "CAButton",
  render: (args) => ({
    components: { CAButton },
    setup() {
      return { args };
    },
    template: `
    <div class="flex items-center gap-4">
      <div class="space-y-4">
        <CAButton v-bind="args" size="sm" variant="primary">primary sm</CAButton>
        <CAButton v-bind="args" size="md" variant="primary">primary md</CAButton>
        <CAButton v-bind="args" size="lg" variant="primary">primary lg</CAButton>
      </div>

      <div class="space-y-4">
        <CAButton v-bind="args" size="sm" variant="outline">outline sm</CAButton>
        <CAButton v-bind="args" size="md" variant="outline">outline md</CAButton>
        <CAButton v-bind="args" size="lg" variant="outline">outline lg</CAButton>
      </div>

      <div class="space-y-4">
        <CAButton v-bind="args" size="sm" variant="ghost">ghost sm</CAButton>
        <CAButton v-bind="args" size="md" variant="ghost">ghost md</CAButton>
        <CAButton v-bind="args" size="lg" variant="ghost">ghost lg</CAButton>
      </div>
    </div>
    `,
  }),
} satisfies Meta<typeof CAButton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithIcons = {
  render: (args) => ({
    components: { CAButton },
    setup() {
      return { args, SendIcon, UserIcon };
    },
    template: `
    <div class="flex items-start gap-8">
      <div v-for="variant in ['primary', 'outline', 'ghost']" :key="variant" class="space-y-4">
        <div v-for="size in ['sm', 'md', 'lg']" :key="size" class="flex items-center gap-4">
          <CAButton v-bind="args" :size="size" :variant="variant" :icon-start="SendIcon">{{ variant }} {{ size }}</CAButton>
          <CAButton v-bind="args" :size="size" :variant="variant" :icon-end="SendIcon">{{ variant }} {{ size }}</CAButton>
          <CAButton v-bind="args" :size="size" :variant="variant" :icon-start="UserIcon" />
        </div>
      </div>
    </div>
    `,
  }),
} satisfies Story;
