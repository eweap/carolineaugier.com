import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Input from "./Input.vue";

const meta: Meta<typeof Input> = {
  component: Input,
  title: "Shadcn/Input",
  render: (args) => ({
    components: { ShadcnInput: Input },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="flex items-center gap-4">
        <ShadcnInput v-bind="args" />
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Disabled: Story = {
  render: (args) => ({
    components: { ShadcnInput: Input },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="flex items-center gap-4">
        <ShadcnInput
          v-bind="args"
          placeholder="Disabled"
          disabled
        />
      </div>
    `,
  }),
};

export const Invalid: Story = {
  render: (args) => ({
    components: { ShadcnInput: Input },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="flex items-center gap-4">
        <ShadcnInput
          v-bind="args"
          placeholder="Invalid"
          aria-invalid="true"
        />
      </div>
    `,
  }),
};
