import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Badge from "./Badge.vue";

const meta: Meta<typeof Badge> = {
  component: Badge,
  title: "Shadcn/Badge",
  render: (args) => ({
    components: { ShadcnBadge: Badge },
    setup() {
      return {
        args,
        variants: ["default", "secondary", "destructive", "outline"],
        // Badge has no size variant: sizes are applied via class overrides
        sizes: {
          sm: "h-4 px-1.5 text-[10px]",
          default: "",
          lg: "h-6 px-3 text-sm",
        },
      };
    },
    template: /* html */ `
      <div class="flex flex-col gap-4">
        <div
          v-for="variant in variants"
          :key="variant"
          class="flex items-center gap-4"
        >
          <span class="w-24 text-sm text-neutral-500">{{ variant }}</span>
          <ShadcnBadge
            v-for="(sizeClass, size) in sizes"
            :key="size"
            v-bind="args"
            :variant="variant"
            :class="sizeClass"
          >
            {{ variant }} {{ size }}
          </ShadcnBadge>
        </div>
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
