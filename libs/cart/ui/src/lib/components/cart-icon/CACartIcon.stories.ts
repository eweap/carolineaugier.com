import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CACartIcon from "./CACartIcon.vue";

const meta = {
  component: CACartIcon,
  title: "CACartIcon",
} satisfies Meta<typeof CACartIcon>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithItems = {
  args: {
    totalQuantity: 3,
  },
} satisfies Story;
