import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Button from "./Button.vue";

const meta: Meta<typeof Button> = {
  component: Button,
  title: "Shadcn/Button",
  render: (args) => ({
    components: { ShadcnButton: Button },
    setup() {
      return {
        args,
        ShadcnButton: Button,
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
        <div
          v-for="variant in variants"
          :key="variant"
          class="flex flex-col items-start gap-6"
        >
          <div
            v-for="state in states"
            :key="state.label"
            class="flex flex-col items-start gap-4"
          >
            <span class="text-xs text-neutral-500">{{ state.label }}</span>
            <component
              :is="ShadcnButton"
              v-for="size in sizes"
              :key="size"
              v-bind="{ ...args, ...state.attrs }"
              :size="size"
              :variant="variant"
              >{{ variant }} {{ size }}</component
            >
          </div>
        </div>
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

