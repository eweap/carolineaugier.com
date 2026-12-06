import type { Meta, StoryObj } from "@storybook/vue3-vite";
import UserIcon from "~icons/material-symbols/person-outline";
import SendIcon from "~icons/material-symbols/send-outline";

import CAButton from "./CAButton.vue";

const meta = {
  component: CAButton,
  title: "CAButton",
  render: (args) => ({
    components: { CAButton },
    setup() {
      return {
        args,
        variants: ["default", "outline", "ghost"],
        sizes: ["sm", "default", "lg"],
        states: [
          { label: "normal", attrs: {} },
          { label: "disabled", attrs: { disabled: true } },
        ],
      };
    },
    template: /* html */ `
      <div class="flex items-start gap-8">
        <!-- variant: default, outline, ghost -->
        <div
          v-for="variant in variants"
          :key="variant"
          class="flex flex-col items-start gap-6"
        >
          <!-- state: normal, disabled -->
          <div
            v-for="state in states"
            :key="state.label"
            class="flex flex-col items-start gap-4"
          >
            <span class="text-xs text-neutral-500">{{ state.label }}</span>
            <!-- sizes: sm, default, lg -->
            <CAButton
              v-for="size in sizes"
              :key="size"
              v-bind="{ ...args, ...state.attrs }"
              :size="size"
              :variant="variant"
              >{{ variant }} {{ size }}</CAButton
            >
          </div>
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
    template: /* html */ `
      <div class="flex items-start gap-8">
        <!-- variant: default, outline, ghost -->
        <div
          v-for="variant in ['default', 'outline', 'ghost']"
          :key="variant"
          class="space-y-4"
        >
          <!-- sizes: sm, default, lg -->
          <div
            v-for="size in ['sm', 'default', 'lg']"
            :key="size"
            class="flex items-center gap-4"
          >
            <CAButton
              v-bind="args"
              :size="size"
              :variant="variant"
              :icon-start="SendIcon"
              >{{ variant }} {{ size }}</CAButton
            >
            <CAButton
              v-bind="args"
              :size="size"
              :variant="variant"
              :icon-end="SendIcon"
              >{{ variant }} {{ size }}</CAButton
            >
          </div>
          <!-- icon-only sizes: icon-sm, icon, icon-lg -->
          <div class="flex items-center gap-4">
            <CAButton
              v-for="size in ['icon-sm', 'icon', 'icon-lg']"
              :key="size"
              v-bind="args"
              :size="size"
              :variant="variant"
              :icon-start="UserIcon"
            />
          </div>
        </div>
      </div>
    `,
  }),
} satisfies Story;
