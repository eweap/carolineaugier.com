import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CATooltip from "./CATooltip.vue";

const meta = {
  component: CATooltip,
  title: "CATooltip",
  args: { content: "Ajouter au panier", side: "top" },
  argTypes: {
    side: {
      control: "select",
      options: ["top", "right", "bottom", "left"],
    },
  },
  render: (args) => ({
    components: { CATooltip },
    setup() {
      return { args };
    },
    template: /* html */ `
      <CATooltip v-bind="args">
        <button class="border-2 px-4 py-2">Survoler</button>
      </CATooltip>
    `,
  }),
} satisfies Meta<typeof CATooltip>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Bottom: Story = { args: { side: "bottom" } };
