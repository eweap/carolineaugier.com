import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CAThemeToggle from "./CAThemeToggle.vue";

const meta = {
  component: CAThemeToggle,
  title: "CAThemeToggle",
} satisfies Meta<typeof CAThemeToggle>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
