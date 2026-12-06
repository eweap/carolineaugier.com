import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Textarea from "./Textarea.vue";

const meta: Meta<typeof Textarea> = {
  component: Textarea,
  title: "Shadcn/Textarea",
  render: (args) => ({
    components: { ShadcnTextarea: Textarea },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="flex items-center gap-4">
        <ShadcnTextarea
          v-bind="args"
          class="h-40 w-96"
        />
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Disabled: Story = {
  render: (args) => ({
    components: { ShadcnTextarea: Textarea },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="flex items-center gap-4">
        <ShadcnTextarea
          v-bind="args"
          class="h-40 w-96"
          placeholder="Disabled"
          disabled
        />
      </div>
    `,
  }),
};

export const Invalid: Story = {
  render: (args) => ({
    components: { ShadcnTextarea: Textarea },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="flex items-center gap-4">
        <ShadcnTextarea
          v-bind="args"
          class="h-40 w-96"
          placeholder="Invalid"
          aria-invalid="true"
        />
      </div>
    `,
  }),
};
