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
      ShadcnButton: Button,
      ShadcnTooltip: Tooltip,
      ShadcnTooltipContent: TooltipContent,
      ShadcnTooltipProvider: TooltipProvider,
      ShadcnTooltipTrigger: TooltipTrigger,
    },
    setup() {
      return { args };
    },
    template: /* html */ `
      <ShadcnTooltipProvider>
        <ShadcnTooltip :default-open="true">
          <ShadcnTooltipTrigger as-child>
            <ShadcnButton variant="outline">Survoler</ShadcnButton>
          </ShadcnTooltipTrigger>
          <ShadcnTooltipContent v-bind="args">Ajouter au panier</ShadcnTooltipContent>
        </ShadcnTooltip>
      </ShadcnTooltipProvider>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Bottom: Story = { args: { side: "bottom" } };
