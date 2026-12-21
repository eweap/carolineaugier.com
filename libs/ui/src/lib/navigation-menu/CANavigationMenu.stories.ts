import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { MENU } from "@carolineaugier/testing";

import CANavigationMenu from "./CANavigationMenu.vue";

const meta = {
  component: CANavigationMenu,
  title: "CANavigationMenu",
  args: {
    items: MENU.items,
  },
} satisfies Meta<typeof CANavigationMenu>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
