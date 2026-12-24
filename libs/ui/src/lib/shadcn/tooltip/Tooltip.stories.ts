import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from ".";
import { Button } from "../button";

const meta: Meta<typeof TooltipContent> = {
  component: TooltipContent,
  title: "Shadcn/Tooltip",
  argTypes: {
    side: {
      control: "select",
      options: ["top", "right", "bottom", "left"],
    },
  },
  args: { side: "top" },
  render: (args) => ({
    components: {
      Button,
      Tooltip,
      TooltipContent,
      TooltipProvider,
      TooltipTrigger,
    },
    setup() {
      return { args };
    },
    template: /* html */ `
      <TooltipProvider>
        <Tooltip :default-open="true">
          <TooltipTrigger as-child>
            <button variant="outline">Survoler</button>
          </TooltipTrigger>
          <TooltipContent v-bind="args">Ajouter au panier</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Bottom: Story = { args: { side: "bottom" } };
