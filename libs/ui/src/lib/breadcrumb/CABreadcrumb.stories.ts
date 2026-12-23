import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CABreadcrumb from "./CABreadcrumb.vue";

const meta = {
  component: CABreadcrumb,
  title: "CABreadcrumb",
  args: {
    items: [
      { label: "Accueil", to: "/" },
      { label: "Boutique", to: "/boutique" },
      { label: "Produit" },
    ],
  },
} satisfies Meta<typeof CABreadcrumb>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TwoLevels: Story = {
  args: {
    items: [{ label: "Accueil", to: "/" }, { label: "Boutique" }],
  },
};
