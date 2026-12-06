import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Skeleton from "./Skeleton.vue";

const meta: Meta<typeof Skeleton> = {
  component: Skeleton,
  title: "Shadcn/Skeleton",
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    class: "h-4 w-64",
  },
};

export const Lines: Story = {
  render: () => ({
    components: { ShadcnSkeleton: Skeleton },
    template: /* html */ `
      <div class="flex w-64 flex-col gap-2">
        <ShadcnSkeleton class="h-6" />
        <ShadcnSkeleton class="h-4 w-1/2" />
      </div>
    `,
  }),
};
