import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Spinner from "./Spinner.vue";

const meta: Meta<typeof Spinner> = {
  component: Spinner,
  title: "Shadcn/Spinner",
  render: (args) => ({
    components: { ShadcnSpinner: Spinner },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="flex items-center gap-4">
        <ShadcnSpinner v-bind="args" />
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Large: Story = {
  args: {
    class: "size-16 text-neutral-900",
  },
};
