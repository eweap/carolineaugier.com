import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CAQuantityPicker from "./CAQuantityPicker.vue";

const meta = {
  component: CAQuantityPicker,
  title: "CAQuantityPicker",
  args: {
    modelValue: 1,
    size: "md",
  },
  render: (args) => ({
    components: { CAQuantityPicker },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="w-48">
        <CAQuantityPicker v-bind="args" />
      </div>
    `,
  }),
} satisfies Meta<typeof CAQuantityPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => ({
    components: { CAQuantityPicker },
    setup() {
      return {
        sizes: [
          { size: "sm", value: 1 },
          { size: "md", value: 3 },
          { size: "lg", value: 5 },
        ],
        states: [
          { label: "normal", props: {} },
          { label: "disabled", props: { disabled: true } },
          { label: "invalid", props: { invalid: true } },
        ],
      };
    },
    template: /* html */ `
      <div class="flex items-start gap-8">
        <div
          v-for="state in states"
          :key="state.label"
          class="w-48 flex flex-col gap-4"
        >
          <span class="text-xs text-neutral-500">{{ state.label }}</span>
          <CAQuantityPicker
            v-for="item in sizes"
            :key="item.size"
            :model-value="item.value"
            :size="item.size"
            v-bind="state.props"
          />
        </div>
      </div>
    `,
  }),
};
